<template>
  <AppPage>
    <template #header>
      <PageHeader
        :icon="IconSettings"
        :on-refresh="refresh"
        :parents="[
          {
            color: data?.color,
            icon: APP_ICONS[data?.icon ?? DEFAULT_SPACE_ICON],
            label: data?.name ?? spaceKey,
            to: organizationRoutes.space(spaceKey),
          },
        ]"
        :title="t('settings')">
        <template
          v-if="data?.canUpdate"
          #actions>
          <BaseButton
            :disabled="removing"
            :form="formId"
            :loading="saving"
            type="submit"
            variant="primary">
            <IconCheck />
            {{ t('save') }}
          </BaseButton>
        </template>
      </PageHeader>
    </template>
    <QueryState
      :data="data"
      :error-title="t('loadError')"
      :loading-text="t('loading')"
      :message="message"
      :on-retry="refresh"
      :pending="pending">
      <template #default="{ data: page }">
        <section class="settings-page">
          <form
            :id="formId"
            @submit.prevent="save">
            <section class="settings-section">
              <BaseSectionHeader :title="t('general')" />
              <BaseFieldGroup>
                <BaseField
                  id="space-settings-name"
                  :label="t('name')">
                  <BaseInput
                    id="space-settings-name"
                    v-model="form.name"
                    :disabled="!page.canUpdate || submitting"
                    required />
                </BaseField>
                <BaseField
                  id="space-settings-key"
                  :hint="t('keyHint')"
                  :label="t('key')">
                  <!-- Not following the name here: a new key renumbers every issue in the space. -->
                  <BaseInput
                    id="space-settings-key"
                    autocapitalize="characters"
                    :disabled="!page.canUpdate || submitting"
                    :maxlength="SPACE_KEY_LENGTH"
                    :model-value="form.key"
                    :pattern="SPACE_KEY_PATTERN"
                    required
                    :title="t('keyHint')"
                    @update:model-value="(key: string) => (form.key = key.toUpperCase())" />
                </BaseField>
                <BaseField
                  v-slot="{ labelId }"
                  :label="t('color')">
                  <AppColorPicker
                    v-model="form.color"
                    :aria-labelledby="labelId"
                    :disabled="!page.canUpdate || submitting" />
                </BaseField>
                <BaseField
                  v-slot="{ labelId }"
                  :label="t('icon')">
                  <AppIconPicker
                    v-model="form.icon"
                    :aria-labelledby="labelId"
                    :color="form.color"
                    :disabled="!page.canUpdate || submitting" />
                </BaseField>
              </BaseFieldGroup>
            </section>
            <SpaceAboutFields
              v-model:description="form.description"
              v-model:links="form.links"
              :disabled="!page.canUpdate || submitting" />
            <AttributeSettings
              v-model="form.attributeSettings"
              :can-edit="page.canUpdate"
              :description="
                form.attributeSettings.overridden ? t('attributesOwn') : t('attributesInherited')
              "
              :disabled="submitting"
              :view="page.attributeSettings" />
            <p
              v-if="saveMessage || removeMessage"
              class="form-error">
              {{ saveMessage || removeMessage }}
            </p>
          </form>
          <BaseDangerZone
            v-if="page.canDelete"
            :description="t('deleteDescription')"
            :title="t('deleteSpace')">
            <BaseButton
              :disabled="submitting"
              :loading="removing"
              variant="danger"
              @click="remove">
              <IconTrash />
              {{ t('deleteSpace') }}
            </BaseButton>
          </BaseDangerZone>
        </section>
      </template>
    </QueryState>
  </AppPage>
</template>

<script setup lang="ts">
import { IconCheck, IconSettings, IconTrash } from '@tabler/icons-vue'
import { computed, reactive, useId, watch } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import BaseDangerZone from '#layers/core/app/ui/components/BaseDangerZone.vue'
import BaseField from '#layers/core/app/ui/components/BaseField.vue'
import BaseFieldGroup from '#layers/core/app/ui/components/BaseFieldGroup.vue'
import BaseInput from '#layers/core/app/ui/components/BaseInput.vue'
import BaseSectionHeader from '#layers/core/app/ui/components/BaseSectionHeader.vue'
import { useConfirm } from '#layers/core/app/ui/composables/useConfirm'
import SpaceAboutFields from '#layers/workspace/app/sections/spaces/space-settings/components/SpaceAboutFields/SpaceAboutFields.vue'
import type {
  SpaceLinkDraft,
  SpaceSettingsPageDeps,
} from '#layers/workspace/app/sections/spaces/space-settings/SpaceSettingsPage.deps'
import AppColorPicker from '#layers/workspace/app/shared/components/AppColorPicker.vue'
import AppIconPicker from '#layers/workspace/app/shared/components/AppIconPicker.vue'
import AppPage from '#layers/workspace/app/shared/components/AppPage.vue'
import type { AttributeSettingsDraft } from '#layers/workspace/app/shared/components/AttributeSettings/AttributeSettings.types'
import AttributeSettings from '#layers/workspace/app/shared/components/AttributeSettings/AttributeSettings.vue'
import {
  toAttributeSettingsDraft,
  toAttributeSettingsSave,
} from '#layers/workspace/app/shared/components/AttributeSettings/attributeSettingsDraft'
import PageHeader from '#layers/workspace/app/shared/components/PageHeader/PageHeader.vue'
import QueryState from '#layers/workspace/app/shared/components/QueryState.vue'
import { useApiAction } from '#layers/workspace/app/shared/composables/useApiAction'
import { useApiQuery } from '#layers/workspace/app/shared/composables/useApiQuery'
import { useUnsavedChangesWarning } from '#layers/workspace/app/shared/composables/useUnsavedChangesWarning'
import {
  APP_ICONS,
  type AppIconName,
  DEFAULT_SPACE_ICON,
} from '#layers/workspace/app/shared/constants/appIcons'
import type { OrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'
import { SPACE_KEY_LENGTH, SPACE_KEY_PATTERN } from '#layers/workspace/app/shared/utils/spaceKey'

const props = defineProps<{
  deps: SpaceSettingsPageDeps
  onDeleted: () => Promise<void> | void
  onUpdated: (spaceKey: string) => Promise<void> | void
  organizationRoutes: OrganizationRoutes
  spaceKey: string
}>()

const confirm = useConfirm()
const { t } = useI18n({
  en: {
    attributesInherited: 'Same as the organization, for the backlog too.',
    attributesOwn: 'Changes in the organization don’t apply here. The backlog uses these too.',
    color: 'Color',
    deleteConfirm: 'Delete this space?',
    deleteDescription: 'Deletes the space for every member. This cannot be undone.',
    deleteSpace: 'Delete space',
    general: 'General',
    icon: 'Icon',
    key: 'Key',
    keyHint:
      'Three Latin letters that start each issue number. Changing it changes every issue number in the space.',
    loadError: 'Could not load space',
    loading: 'Loading space…',
    name: 'Name',
    save: 'Save',
    settings: 'Space settings',
  },
  ru: {
    attributesInherited: 'Как в организации, и для бэклога тоже.',
    attributesOwn: 'Изменения в организации сюда не доходят. Бэклог использует эти же.',
    color: 'Цвет',
    deleteConfirm: 'Удалить это пространство?',
    deleteDescription: 'Удаляет пространство для всех участников. Отменить нельзя.',
    deleteSpace: 'Удалить пространство',
    general: 'Общие',
    icon: 'Значок',
    key: 'Ключ',
    keyHint:
      'Три латинские буквы, с которых начинается номер задачи. Новый ключ меняет номера всех задач пространства.',
    loadError: 'Не удалось загрузить пространство',
    loading: 'Загрузка пространства…',
    name: 'Название',
    save: 'Сохранить',
    settings: 'Настройки пространства',
  },
})

const form = reactive<{
  attributeSettings: AttributeSettingsDraft
  color: string
  description: string
  icon: AppIconName
  key: string
  links: SpaceLinkDraft[]
  name: string
}>({
  attributeSettings: { attributes: [], overridden: false },
  color: '',
  description: '',
  icon: DEFAULT_SPACE_ICON,
  key: '',
  links: [],
  name: '',
})

// Set once saved, so leaving for the space page doesn't ask about changes that were just saved.
const state = reactive({ saved: false })

const { data, message, pending, refresh } = await useApiQuery(
  () => `space-settings:${props.spaceKey}`,
  (signal) => props.deps.view({ signal, spaceKey: props.spaceKey }),
)

watch(
  data,
  (value) => {
    if (!value) {
      return
    }
    form.attributeSettings = toAttributeSettingsDraft(value.attributeSettings, 'space')
    form.color = value.color
    form.description = value.description
    form.icon = value.icon
    form.key = props.spaceKey
    form.links = value.links.map((link) => ({ ...link }))
    form.name = value.name
  },
  { immediate: true },
)

const { execute: saveSpace, message: saveMessage, pending: saving } = useApiAction(props.deps.save)
const {
  execute: removeSpace,
  message: removeMessage,
  pending: removing,
} = useApiAction(props.deps.remove)
const formId = `space-settings-${useId()}`
const submitting = computed(() => saving.value || removing.value)

// Rows left empty aren't links.
const filledLinks = (): SpaceLinkDraft[] =>
  form.links
    .map((link) => ({ ...link, description: link.description.trim(), url: link.url.trim() }))
    .filter((link) => link.url || link.description)

const dirty = computed(() => {
  const loaded = data.value
  if (!loaded || state.saved) {
    return false
  }
  return (
    form.name !== loaded.name ||
    form.color !== loaded.color ||
    form.icon !== loaded.icon ||
    form.key.trim() !== props.spaceKey ||
    form.description.trim() !== loaded.description.trim() ||
    JSON.stringify(filledLinks()) !==
      JSON.stringify(loaded.links.map(({ description, id, url }) => ({ description, id, url }))) ||
    toAttributeSettingsSave(loaded.attributeSettings, 'space', form.attributeSettings) !== null
  )
})

useUnsavedChangesWarning(dirty)

const save = async (): Promise<void> => {
  const loaded = data.value
  if (!loaded) {
    return
  }
  const key = form.key.trim()
  const saved = await saveSpace({
    attributeSettings: toAttributeSettingsSave(
      loaded.attributeSettings,
      'space',
      form.attributeSettings,
    ),
    color: form.color,
    description: form.description,
    icon: form.icon,
    links: filledLinks(),
    name: form.name,
    newKey: key,
    oldKey: props.spaceKey,
  })
  if (saved) {
    state.saved = true
    await props.onUpdated(key)
  }
}

const remove = async (): Promise<void> => {
  if (
    (await confirm({ danger: true, title: t('deleteConfirm') })) &&
    (await removeSpace({ spaceKey: props.spaceKey }))
  ) {
    await props.onDeleted()
  }
}
</script>
