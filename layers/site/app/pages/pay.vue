<template>
  <SiteHeader />
  <main class="checkout">
    <h1>{{ t('title') }}</h1>
    <p role="status">{{ t(status) }}</p>
  </main>
  <SiteFooter />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

import { useRoute, useRuntimeConfig, useSeoMeta } from '#app'
import { definePageMeta } from '#app/composables/pages'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import SiteFooter from '#layers/core/app/public-shell/components/SiteFooter.vue'
import SiteHeader from '#layers/core/app/public-shell/components/SiteHeader.vue'
import { loadPaddle } from '#layers/site/app/sections/pay/loadPaddle'

definePageMeta({ layout: 'landing' })

const { locale, t } = useI18n({
  en: {
    closed: 'Checkout closed. Reload this page to reopen it.',
    completed: 'Payment received. You can close this page.',
    failed: 'Checkout could not open. Reload to try again.',
    missing: 'Open the payment link you received to continue.',
    opening: 'Opening secure checkout…',
    title: 'Checkout',
    unavailable: 'Payments are temporarily unavailable.',
  },
  ru: {
    closed: 'Окно оплаты закрыто. Обновите страницу, чтобы открыть его снова.',
    completed: 'Платёж получен. Вы можете закрыть эту страницу.',
    failed: 'Не удалось открыть окно оплаты. Обновите страницу, чтобы попробовать снова.',
    missing: 'Для продолжения откройте полученную ссылку на оплату.',
    opening: 'Открываем защищённое окно оплаты…',
    title: 'Оплата',
    unavailable: 'Оплата временно недоступна.',
  },
})

useSeoMeta({ robots: 'noindex', title: t('title') })

const route = useRoute()
const config = useRuntimeConfig()
const status = ref<'closed' | 'completed' | 'failed' | 'missing' | 'opening' | 'unavailable'>(
  typeof route.query._ptxn === 'string' && route.query._ptxn.startsWith('txn_')
    ? 'opening'
    : 'missing',
)

const token = config.public.paddleClientToken || config.public.paddleCheckoutClientToken
if (!token) {
  status.value = 'unavailable'
}

let active = true
onUnmounted(() => {
  active = false
})

onMounted(async () => {
  if (status.value !== 'opening') {
    return
  }

  if (!token.startsWith('test_') && !token.startsWith('live_')) {
    status.value = 'failed'
    return
  }

  try {
    const paddle = await loadPaddle()
    if (!active) {
      return
    }
    const eventCallback = ({ name }: { name: string }) => {
      if (!active) {
        return
      }
      if (name === 'checkout.completed') {
        status.value = 'completed'
      }
      if (name === 'checkout.error') {
        status.value = 'failed'
      }
      if (name === 'checkout.closed' && status.value === 'opening') {
        status.value = 'closed'
      }
    }
    if (paddle.Initialized) {
      paddle.Update({ eventCallback })
      paddle.Checkout.open({
        settings: { locale: locale.value },
        transactionId: String(route.query._ptxn),
      })
    } else {
      if (token.startsWith('test_')) {
        paddle.Environment.set('sandbox')
      }
      paddle.Initialize({ checkout: { settings: { locale: locale.value } }, eventCallback, token })
    }
  } catch {
    if (active) {
      status.value = 'failed'
    }
  }
})
</script>

<style scoped>
.checkout {
  margin: 0 auto;
  max-width: 720px;
  padding: 96px 24px;
}
</style>
