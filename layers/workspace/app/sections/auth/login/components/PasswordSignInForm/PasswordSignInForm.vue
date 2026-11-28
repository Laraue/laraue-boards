<template>
  <form
    class="password-sign-in"
    @submit.prevent="submit">
    <BaseFieldGroup>
      <BaseField
        id="password-sign-in-email"
        :label="t('email')">
        <BaseInput
          id="password-sign-in-email"
          v-model="email"
          autocomplete="username"
          :disabled="disabled"
          required
          type="email" />
      </BaseField>
      <BaseField
        id="password-sign-in-password"
        :label="t('password')">
        <BaseInput
          id="password-sign-in-password"
          v-model="password"
          autocomplete="current-password"
          :disabled="disabled"
          required
          type="password" />
      </BaseField>
    </BaseFieldGroup>
    <BaseButton
      :disabled="disabled"
      :loading="loading"
      type="submit"
      variant="primary">
      {{ t('signIn') }}
    </BaseButton>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import BaseField from '#layers/core/app/ui/components/BaseField.vue'
import BaseFieldGroup from '#layers/core/app/ui/components/BaseFieldGroup.vue'
import BaseInput from '#layers/core/app/ui/components/BaseInput.vue'

const props = defineProps<{
  disabled: boolean
  loading: boolean
  onSignIn: (input: { email: string; password: string }) => Promise<void> | void
}>()

const { t } = useI18n({
  en: {
    email: 'Email',
    password: 'Password',
    signIn: 'Sign in',
  },
  ru: {
    email: 'Email',
    password: 'Пароль',
    signIn: 'Войти',
  },
})

const email = ref('')
const password = ref('')

const submit = async (): Promise<void> => {
  await props.onSignIn({ email: email.value.trim(), password: password.value })
}
</script>

<style scoped>
.password-sign-in {
  display: grid;
  gap: var(--space-4);
  margin-top: var(--space-6);
  text-align: start;
}
</style>
