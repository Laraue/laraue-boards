<template>
  <AppPage>
    <template #header>
      <PageHeader
        :icon="APP_ICONS[state.icon]"
        :icon-color="state.color"
        :title="t('createSpace')" />
    </template>
    <section class="create-space-page">
      <form
        class="create-space-form"
        @submit.prevent="submit">
        <BaseFieldGroup>
          <BaseField
            id="create-space-name"
            :label="t('name')">
            <BaseInput
              id="create-space-name"
              v-model="state.name"
              :disabled="pending"
              required />
          </BaseField>
          <BaseField
            id="create-space-key"
            :hint="t('keyHint')"
            :label="t('key')">
            <BaseInput
              id="create-space-key"
              autocapitalize="characters"
              :disabled="pending"
              :maxlength="SPACE_KEY_LENGTH"
              :model-value="state.key"
              :pattern="SPACE_KEY_PATTERN"
              required
              :title="t('keyHint')"
              @update:model-value="editKey" />
          </BaseField>
          <BaseField
            v-slot="{ labelId }"
            :label="t('color')">
            <AppColorPicker
              v-model="state.color"
              :aria-labelledby="labelId"
              :disabled="pending" />
          </BaseField>
          <BaseField
            v-slot="{ labelId }"
            :label="t('icon')">
            <AppIconPicker
              v-model="state.icon"
              :aria-labelledby="labelId"
              :color="state.color"
              :disabled="pending" />
          </BaseField>
        </BaseFieldGroup>
        <p
          v-if="message"
          class="form-error">
          {{ message }}
        </p>
        <div class="form-actions">
          <BaseButton
            :loading="pending"
            type="submit"
            variant="primary">
            <IconPlus />
            {{ t('createSpace') }}
          </BaseButton>
        </div>
      </form>
    </section>
  </AppPage>
</template>

<script setup lang="ts">
import { IconPlus } from '@tabler/icons-vue'
import { reactive, watch } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import BaseField from '#layers/core/app/ui/components/BaseField.vue'
import BaseFieldGroup from '#layers/core/app/ui/components/BaseFieldGroup.vue'
import BaseInput from '#layers/core/app/ui/components/BaseInput.vue'
import type { CreateSpacePageDeps } from '#layers/workspace/app/sections/spaces/create-space/CreateSpacePage.deps'
import AppColorPicker from '#layers/workspace/app/shared/components/AppColorPicker.vue'
import AppIconPicker from '#layers/workspace/app/shared/components/AppIconPicker.vue'
import AppPage from '#layers/workspace/app/shared/components/AppPage.vue'
import PageHeader from '#layers/workspace/app/shared/components/PageHeader/PageHeader.vue'
import { useApiAction } from '#layers/workspace/app/shared/composables/useApiAction'
import { APP_ICONS, DEFAULT_SPACE_ICON } from '#layers/workspace/app/shared/constants/appIcons'
import { DEFAULT_COLOR } from '#layers/workspace/app/shared/constants/colors'
import {
  SPACE_KEY_LENGTH,
  SPACE_KEY_PATTERN,
  suggestSpaceKey,
} from '#layers/workspace/app/shared/utils/spaceKey'

const props = defineProps<{
  deps: CreateSpacePageDeps
  onCreated: (spaceKey: string) => Promise<void> | void
}>()

const { t } = useI18n({
  en: {
    color: 'Color',
    createSpace: 'Create space',
    icon: 'Icon',
    key: 'Key',
    keyHint: 'Three Latin letters that start each issue number, like TSK-12.',
    name: 'Name',
  },
  ru: {
    color: 'Цвет',
    createSpace: 'Создать пространство',
    icon: 'Значок',
    key: 'Ключ',
    keyHint: 'Три латинские буквы, с которых начинается номер задачи, например TSK-12.',
    name: 'Название',
  },
})

const state = reactive({
  color: DEFAULT_COLOR,
  icon: DEFAULT_SPACE_ICON,
  key: '',
  // The key follows the name until the user types one of their own.
  keyEdited: false,
  name: '',
})

watch(
  () => state.name,
  (name) => {
    if (!state.keyEdited) {
      state.key = suggestSpaceKey(name)
    }
  },
)

const editKey = (key: string): void => {
  state.key = key.toUpperCase()
  // Cleared, it follows the name again.
  state.keyEdited = key !== ''
}

const { execute: create, message, pending } = useApiAction(props.deps.create)

const submit = async (): Promise<void> => {
  const created = await create({
    color: state.color,
    icon: state.icon,
    key: state.key.trim(),
    name: state.name,
  })
  if (created) {
    await props.onCreated(created.value)
  }
}
</script>

<style scoped>
.create-space-page {
  margin-inline: auto;
  max-width: 768px;
  width: 100%;
}

.create-space-form {
  display: grid;
  gap: var(--space-5);
}
</style>
