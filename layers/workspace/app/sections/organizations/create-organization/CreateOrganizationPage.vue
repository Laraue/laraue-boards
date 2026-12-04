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
import { reactive } from 'vue'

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
})

useHead({ title: t('createOrganization') })

const { execute: create, message, pending } = useApiAction(props.deps.create)

const submit = async (): Promise<void> => {
  const created = await create({ ...form })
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
