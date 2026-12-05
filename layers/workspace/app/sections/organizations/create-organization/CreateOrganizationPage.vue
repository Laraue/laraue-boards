<template>
  <section class="org-picker">
    <div class="picker-card">
      <BaseSectionHeader
        :description="t('createDescription')"
        :title="t('createOrganization')">
        <template #leading>
          <AppBackLink
            :label="t('backToOrganizations')"
            to="/organizations" />
        </template>
      </BaseSectionHeader>
      <form
        class="create-organization-form"
        @submit.prevent="submit">
        <BaseFieldGroup>
          <BaseField
            id="create-organization-name"
            :label="t('name')">
            <BaseInput
              id="create-organization-name"
              v-model="form.name"
              required />
          </BaseField>
          <BaseField
            id="create-organization-slug"
            :hint="t('slugHint')"
            :label="t('slug')">
            <BaseInput
              id="create-organization-slug"
              v-model="form.slug"
              :maxlength="SLUG_MAX_LENGTH"
              :minlength="SLUG_MIN_LENGTH"
              :pattern="SLUG_PATTERN"
              :placeholder="t('slugPlaceholder')"
              required />
          </BaseField>
          <!-- Only when the name has fewer than three Latin letters to take the key from. -->
          <BaseField
            v-if="keyNeeded"
            id="create-organization-space-key"
            :hint="t('spaceKeyHint')"
            :label="t('spaceKey')">
            <BaseInput
              id="create-organization-space-key"
              :maxlength="SPACE_KEY_LENGTH"
              :model-value="form.spaceKey"
              :pattern="SPACE_KEY_PATTERN"
              placeholder="ABC"
              required
              @update:model-value="form.spaceKey = $event.toUpperCase()" />
          </BaseField>
          <BaseField
            v-slot="{ labelId }"
            :label="t('color')">
            <AppColorPicker
              v-model="form.color"
              :aria-labelledby="labelId" />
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
            {{ t('createOrganization') }}
          </BaseButton>
        </div>
      </form>
    </div>
  </section>
</template>

<script setup lang="ts">
import { IconPlus } from '@tabler/icons-vue'
import { computed, reactive } from 'vue'

import { useHead } from '#app'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import BaseField from '#layers/core/app/ui/components/BaseField.vue'
import BaseFieldGroup from '#layers/core/app/ui/components/BaseFieldGroup.vue'
import BaseInput from '#layers/core/app/ui/components/BaseInput.vue'
import BaseSectionHeader from '#layers/core/app/ui/components/BaseSectionHeader.vue'
import type { CreateOrganizationPageDeps } from '#layers/workspace/app/sections/organizations/create-organization/CreateOrganizationPage.deps'
import AppBackLink from '#layers/workspace/app/shared/components/AppBackLink.vue'
import AppColorPicker from '#layers/workspace/app/shared/components/AppColorPicker.vue'
import { useApiAction } from '#layers/workspace/app/shared/composables/useApiAction'
import { DEFAULT_COLOR } from '#layers/workspace/app/shared/constants/colors'
import {
  SPACE_KEY_LENGTH,
  SPACE_KEY_PATTERN,
  suggestSpaceKey,
} from '#layers/workspace/app/shared/utils/spaceKey'

const props = defineProps<{
  deps: CreateOrganizationPageDeps
  onCreated: (organizationKey: string) => Promise<void> | void
}>()

const { t } = useI18n({
  en: {
    backToOrganizations: 'Back to organizations',
    color: 'Color',
    createDescription: 'Create a new workspace for your team.',
    createOrganization: 'Create organization',
    name: 'Name',
    slug: 'Slug',
    slugHint: 'Lowercase letters and digits, words joined by single hyphens, 3–64 characters.',
    slugPlaceholder: 'acme-studio',
    spaceKey: 'Space key',
    spaceKeyHint:
      'The name has no three Latin letters to make the key of the first space from. Type three, e.g. ROM: issues will be numbered ROM-1, ROM-2.',
  },
  ru: {
    backToOrganizations: 'Назад к организациям',
    color: 'Цвет',
    createDescription: 'Создайте новую организацию для своей команды.',
    createOrganization: 'Создать организацию',
    name: 'Название',
    slug: 'Идентификатор',
    slugHint: 'Строчные латинские буквы и цифры, слова через один дефис, от 3 до 64 символов.',
    slugPlaceholder: 'acme-studio',
    spaceKey: 'Ключ пространства',
    spaceKeyHint:
      'В названии нет трёх латинских букв для ключа первого пространства. Введите три, например ROM: задачи будут нумероваться ROM-1, ROM-2.',
  },
})

// The same rule as the backend's OrganizationSlug (BRD-391); the browser anchors the pattern to the whole value.
const SLUG_PATTERN = '[a-z0-9]+(-[a-z0-9]+)*'
const SLUG_MIN_LENGTH = 3
const SLUG_MAX_LENGTH = 64

const form = reactive({
  color: DEFAULT_COLOR,
  name: '',
  slug: '',
  spaceKey: '',
})

// The backend takes the first space's key from the name when it can (SpaceKey.Suggest).
const keyNeeded = computed(() => form.name.trim() !== '' && suggestSpaceKey(form.name) === '')

useHead({ title: t('createOrganization') })

const { execute: create, message, pending } = useApiAction(props.deps.create)

const submit = async (): Promise<void> => {
  const created = await create({
    color: form.color,
    name: form.name,
    slug: form.slug,
    ...(keyNeeded.value ? { spaceKey: form.spaceKey } : {}),
  })
  if (created) {
    await props.onCreated(created.value.organizationKey)
  }
}
</script>

<style scoped>
.org-picker {
  display: grid;
  justify-items: center;
  padding: var(--space-8) var(--space-4);
}

.picker-card {
  width: min(var(--form-page-max-width), 100%);
}

.create-organization-form {
  display: grid;
  gap: var(--space-5);
  margin-top: var(--space-6);
}
</style>
