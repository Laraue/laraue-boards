<template>
  <QueryState
    :data="data"
    :error-title="t('loadError')"
    :loading-text="t('loading')"
    :message="message"
    :on-retry="refresh"
    :pending="pending">
    <template #default="{ data: attribute }">
      <section class="form-page">
        <BaseSectionHeader :title="t('editAttribute')">
          <template #leading>
            <AppBackLink
              :label="t('backToAttributes')"
              :to="organizationRoutes.attributes()" />
          </template>
        </BaseSectionHeader>
        <form
          v-if="draft"
          class="attribute-editor"
          @submit.prevent="submit">
          <BaseFieldGroup>
            <BaseField
              id="edit-attribute-name"
              :label="t('name')">
              <BaseInput
                id="edit-attribute-name"
                v-model="draft.name"
                maxlength="64"
                required />
            </BaseField>
            <BaseField
              v-slot="{ labelId }"
              :label="t('color')">
              <AppColorPicker
                v-model="draft.color"
                :aria-labelledby="labelId" />
            </BaseField>
            <BaseField
              v-slot="{ labelId }"
              :label="t('icon')">
              <AppIconPicker
                v-model="draft.icon"
                :aria-labelledby="labelId"
                :color="draft.color" />
            </BaseField>
          </BaseFieldGroup>
          <fieldset>
            <legend>{{ t('usage') }}</legend>
            <BaseCheckbox v-model="draft.isEnabled">{{ t('enabled') }}</BaseCheckbox>
            <p class="usage-hint muted">{{ t('enabledHint') }}</p>
            <BaseCheckbox v-model="draft.showOnCard">{{ t('showOnCard') }}</BaseCheckbox>
            <p class="usage-hint muted">{{ t('showOnCardHint') }}</p>
          </fieldset>
          <fieldset v-if="draft.data.type === 'list'">
            <legend>{{ t('options') }}</legend>
            <TransitionGroup
              name="list"
              tag="div">
              <div
                v-for="(option, index) in draft.data.listValues"
                :key="option.key"
                class="attribute-option">
                <BaseInput
                  v-model="option.name"
                  :aria-label="`${t('option')} ${index + 1}`"
                  maxlength="64"
                  required />
                <BaseIconButton
                  :disabled="draft.data.listValues.length === 1"
                  :label="`${t('removeOption')} ${index + 1}`"
                  variant="danger"
                  @click="draft.data.listValues.splice(index, 1)">
                  <IconTrash />
                </BaseIconButton>
              </div>
            </TransitionGroup>
            <BaseButton
              class="add-option"
              @click="addOption">
              <IconPlus />
              {{ t('addOption') }}
            </BaseButton>
          </fieldset>

          <p
            v-if="updateMessage || deleteMessage"
            class="form-error">
            {{ updateMessage || deleteMessage }}
          </p>
          <div class="form-actions">
            <BaseButton
              :disabled="submitting"
              type="submit"
              variant="primary">
              <IconCheck />
              {{ submitting ? t('saving') : t('saveAttribute') }}
            </BaseButton>
          </div>
        </form>
        <BaseDangerZone
          :description="t('deleteDescription')"
          :title="t('deleteAttribute')">
          <BaseButton
            :disabled="submitting"
            variant="danger"
            @click="remove(attribute)">
            <IconTrash />
            {{ t('deleteAttribute') }}
          </BaseButton>
        </BaseDangerZone>
      </section>
    </template>
  </QueryState>
</template>

<script setup lang="ts">
import { IconCheck, IconPlus, IconTrash } from '@tabler/icons-vue'
import { TransitionGroup, computed, ref, watch } from 'vue'

import { useHead } from '#app'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import BaseCheckbox from '#layers/core/app/ui/components/BaseCheckbox.vue'
import BaseDangerZone from '#layers/core/app/ui/components/BaseDangerZone.vue'
import BaseField from '#layers/core/app/ui/components/BaseField.vue'
import BaseFieldGroup from '#layers/core/app/ui/components/BaseFieldGroup.vue'
import BaseIconButton from '#layers/core/app/ui/components/BaseIconButton.vue'
import BaseInput from '#layers/core/app/ui/components/BaseInput.vue'
import BaseSectionHeader from '#layers/core/app/ui/components/BaseSectionHeader.vue'
import { useConfirm } from '#layers/core/app/ui/composables/useConfirm'
import type {
  Attribute,
  AttributeDraft,
  AttributePageDeps,
  UpdateAttributeInput,
} from '#layers/workspace/app/sections/organizations/attributes/attribute/AttributePage.deps'
import AppBackLink from '#layers/workspace/app/shared/components/AppBackLink.vue'
import AppColorPicker from '#layers/workspace/app/shared/components/AppColorPicker.vue'
import AppIconPicker from '#layers/workspace/app/shared/components/AppIconPicker.vue'
import QueryState from '#layers/workspace/app/shared/components/QueryState.vue'
import { useApiAction } from '#layers/workspace/app/shared/composables/useApiAction'
import { useApiQuery } from '#layers/workspace/app/shared/composables/useApiQuery'
import { assertNever } from '#layers/workspace/app/shared/utils/assertNever'
import type { OrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

const props = defineProps<{
  attributeId: string
  deps: AttributePageDeps
  onFinished: () => Promise<void> | void
  organizationRoutes: OrganizationRoutes
}>()

const confirm = useConfirm()
const { t } = useI18n({
  en: {
    addOption: 'Add option',
    attribute: 'attribute',
    backToAttributes: 'Back to attributes',
    color: 'Color',
    deleteAttribute: 'Delete attribute',
    deleteDescription: 'Removes the field and its values from every issue.',
    editAttribute: 'Edit attribute',
    enabled: 'Available',
    enabledHint:
      'Available in spaces and epics that follow the organization’s settings. When off, the attribute stays in the organization and keeps its values; a space or epic can still turn it on in its own settings.',
    icon: 'Icon',
    loadError: 'Could not load attribute',
    loading: 'Loading attribute…',
    name: 'Name',
    option: 'Option',
    options: 'Options',
    removeOption: 'Remove option',
    saveAttribute: 'Save attribute',
    saving: 'Saving…',
    showOnCard: 'Shown on cards',
    showOnCardHint: 'Its value appears on issue cards where the organization’s settings apply.',
    usage: 'By default',
  },
  ru: {
    addOption: 'Добавить вариант',
    attribute: 'атрибут',
    backToAttributes: 'Назад к атрибутам',
    color: 'Цвет',
    deleteAttribute: 'Удалить атрибут',
    deleteDescription: 'Удаляет поле и его значения из всех задач.',
    editAttribute: 'Изменить атрибут',
    enabled: 'Доступен',
    enabledHint:
      'Доступен в пространствах и эпиках, которые следуют настройкам организации. Если выключить, атрибут остаётся в организации и сохраняет значения; пространство или эпик может включить его в своих настройках.',
    icon: 'Иконка',
    loadError: 'Не удалось загрузить атрибут',
    loading: 'Загрузка атрибута…',
    name: 'Название',
    option: 'Вариант',
    options: 'Варианты',
    removeOption: 'Удалить вариант',
    saveAttribute: 'Сохранить атрибут',
    saving: 'Сохранение…',
    showOnCard: 'На карточках',
    showOnCardHint: 'Значение видно на карточках задач там, где действуют настройки организации.',
    usage: 'По умолчанию',
  },
})

const { data, message, pending, refresh } = await useApiQuery(
  () => `attribute:${props.attributeId}`,
  (signal) => props.deps.view({ attributeId: props.attributeId, signal }),
)

useHead({
  title: computed(() => (data.value ? `${data.value.name} ${t('attribute')}` : t('editAttribute'))),
})

const {
  execute: update,
  message: updateMessage,
  pending: updating,
} = useApiAction(props.deps.update)

const {
  execute: deleteAttribute,
  message: deleteMessage,
  pending: deleting,
} = useApiAction(props.deps.delete)

const submitting = computed(() => updating.value || deleting.value)

let nextOptionKey = 0

const toDraft = (attribute: Attribute): AttributeDraft => {
  const base = {
    color: attribute.color,
    icon: attribute.icon,
    id: attribute.id,
    isEnabled: attribute.isEnabled,
    name: attribute.name,
    showOnCard: attribute.showOnCard,
  }
  switch (attribute.data.type) {
    case 'text':
      return { ...base, data: { type: 'text' } }
    case 'list':
      return {
        ...base,
        data: {
          listValues:
            attribute.data.listValues.length > 0
              ? attribute.data.listValues.map((option) => ({
                  id: option.id,
                  key: nextOptionKey++,
                  name: option.name,
                }))
              : [{ id: null, key: nextOptionKey++, name: '' }],
          type: 'list',
        },
      }
    case 'integer':
      return { ...base, data: { type: 'integer' } }
    case 'decimal':
      return { ...base, data: { type: 'decimal' } }
    case 'date':
      return { ...base, data: { type: 'date' } }
    case 'dateTime':
      return { ...base, data: { type: 'dateTime' } }
    default:
      return assertNever(attribute.data)
  }
}

const draft = ref<AttributeDraft | undefined>(data.value ? toDraft(data.value) : undefined)

watch(data, (attribute) => {
  draft.value = attribute ? toDraft(attribute) : undefined
})

const addOption = () => {
  if (draft.value?.data.type === 'list') {
    draft.value.data.listValues.push({ id: null, key: nextOptionKey++, name: '' })
  }
}

const toInput = ({
  color,
  data: attributeData,
  icon,
  id,
  isEnabled,
  name,
  showOnCard,
}: AttributeDraft): UpdateAttributeInput => {
  switch (attributeData.type) {
    case 'list':
      return {
        color,
        data: {
          listValues: attributeData.listValues.map((option) => ({
            id: option.id,
            name: option.name,
          })),
          type: 'list',
        },
        icon,
        id,
        isEnabled,
        name,
        showOnCard,
      }
    case 'text':
    case 'integer':
    case 'decimal':
    case 'date':
    case 'dateTime':
      return { color, data: { type: attributeData.type }, icon, id, isEnabled, name, showOnCard }
    default:
      return assertNever(attributeData)
  }
}

const submit = async () => {
  if (draft.value && (await update(toInput(draft.value)))) {
    await props.onFinished()
  }
}

const remove = async (attribute: Attribute) => {
  if (
    (await confirm({ danger: true, title: `${t('deleteAttribute')} "${attribute.name}"?` })) &&
    (await deleteAttribute({ id: attribute.id }))
  ) {
    await props.onFinished()
  }
}
</script>

<style scoped>
.form-page {
  display: grid;
  gap: var(--space-5);
}

.attribute-editor {
  display: grid;
  gap: var(--space-5);
}

.attribute-editor fieldset {
  border: 0;
  margin: 0;
  min-width: 0;
  padding: 0;
}

.attribute-editor legend {
  font-weight: var(--font-weight-medium);
  margin-bottom: var(--space-2);
}

.attribute-option {
  align-items: center;
  display: grid;
  gap: var(--space-2);
  grid-template-columns: minmax(0, 1fr) auto;
  margin-bottom: var(--space-2);
}

.add-option {
  margin-top: var(--space-2);
}

.usage-hint {
  font-size: var(--font-size-sm);
  margin: 0 0 var(--space-2) var(--space-6);
}
</style>
