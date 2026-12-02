<template>
  <SiteHeader />
  <main class="checkout">
    <h1>{{ t('title') }}</h1>
    <p role="status">{{ t(status) }}</p>
  </main>
  <SiteFooter />
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { useRoute, useRuntimeConfig, useSeoMeta } from '#app'
import { definePageMeta } from '#app/composables/pages'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import SiteFooter from '#layers/core/app/public-shell/components/SiteFooter.vue'
import SiteHeader from '#layers/core/app/public-shell/components/SiteHeader.vue'

interface PaddleCheckout {
  Environment: { set: (environment: 'sandbox') => void }
  Initialize: (options: {
    checkout: { settings: { locale: string } }
    eventCallback: (event: { name: string }) => void
    token: string
  }) => void
}

definePageMeta({ layout: 'landing' })

const { locale, t } = useI18n({
  en: {
    closed: 'Checkout closed. Reload this page to reopen it.',
    completed: 'Payment received. You can close this page.',
    failed: 'Checkout could not open. Reload to try again.',
    missing: 'Open the payment link you received to continue.',
    opening: 'Opening secure checkout…',
    title: 'Checkout',
  },
  ru: {
    closed: 'Окно оплаты закрыто. Обновите страницу, чтобы открыть его снова.',
    completed: 'Платёж получен. Вы можете закрыть эту страницу.',
    failed: 'Не удалось открыть окно оплаты. Обновите страницу, чтобы попробовать снова.',
    missing: 'Для продолжения откройте полученную ссылку на оплату.',
    opening: 'Открываем защищённое окно оплаты…',
    title: 'Оплата',
  },
})

useSeoMeta({ robots: 'noindex', title: t('title') })

const route = useRoute()
const config = useRuntimeConfig()
const status = ref<'closed' | 'completed' | 'failed' | 'missing' | 'opening'>(
  typeof route.query._ptxn === 'string' && route.query._ptxn.startsWith('txn_')
    ? 'opening'
    : 'missing',
)

onMounted(() => {
  if (status.value !== 'opening') return

  const token = config.public.paddleClientToken
  if (!token.startsWith('test_') && !token.startsWith('live_')) {
    status.value = 'failed'
    return
  }

  const script = document.createElement('script')
  script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'
  script.onerror = () => {
    status.value = 'failed'
  }
  script.onload = () => {
    const { Paddle } = window as Window & { Paddle?: PaddleCheckout }
    if (!Paddle) {
      status.value = 'failed'
      return
    }

    try {
      if (token.startsWith('test_')) Paddle.Environment.set('sandbox')
      Paddle.Initialize({
        checkout: { settings: { locale: locale.value } },
        eventCallback: ({ name }) => {
          if (name === 'checkout.completed') status.value = 'completed'
          if (name === 'checkout.error') status.value = 'failed'
          if (name === 'checkout.closed' && status.value === 'opening') status.value = 'closed'
        },
        token,
      })
    } catch {
      status.value = 'failed'
    }
  }

  document.head.append(script)
})
</script>

<style scoped>
.checkout {
  margin: 0 auto;
  max-width: 720px;
  padding: 96px 24px;
}
</style>
