<template>
  <SiteHeader />
  <main class="refund">
    <article>
      <h1>{{ t('title') }}</h1>
      <p class="updated">{{ t('updated') }}</p>
      <h2>{{ t('eligibleTitle') }}</h2>
      <p>{{ t('eligible') }}</p>
      <h2>{{ t('renewalsTitle') }}</h2>
      <p>{{ t('renewals') }}</p>
      <h2>{{ t('cancelTitle') }}</h2>
      <p>{{ t('cancel') }}</p>
      <h2>{{ t('requestTitle') }}</h2>
      <p>{{ t('request') }} <a :href="`mailto:${sellerDetails.email}`">{{ sellerDetails.email }}</a>.</p>
      <h2>{{ t('exceptionsTitle') }}</h2>
      <p>{{ t('exceptions') }}</p>
    </article>
  </main>
  <SiteFooter />
</template>

<script setup lang="ts">
import { definePageMeta } from '#app/composables/pages'
import { sellerDetails } from '#layers/core/app/constants/sellerDetails'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import SiteFooter from '#layers/core/app/public-shell/components/SiteFooter.vue'
import SiteHeader from '#layers/core/app/public-shell/components/SiteHeader.vue'

definePageMeta({ layout: 'landing' })

const { t } = useI18n({
  en: {
    title: 'Refund policy', updated: 'Version of December 2, 2026',
    eligibleTitle: 'First purchase',
    eligible: 'You may request a refund within 14 days of your first purchase of a subscription or token pack.',
    renewalsTitle: 'Renewals',
    renewals: 'Subscription renewal payments are non-refundable, except where a refund is required by applicable law or the service was not provided through the seller\'s fault.',
    cancelTitle: 'Cancel a subscription',
    cancel: 'Cancel at any time to stop future renewals. Your paid access remains active until the end of the current billing period. The current period is not prorated or refunded when you cancel.',
    requestTitle: 'How to request a refund',
    request: 'Email us or reply to your Paddle receipt with the purchase details. Paddle may request identity information when needed. Paddle processes approved refunds to the original payment method.',
    exceptionsTitle: 'Legal rights',
    exceptions: 'This policy does not limit refund rights that apply under mandatory law.',
  },
  ru: {
    title: 'Условия возврата', updated: 'Редакция от 2 декабря 2026 года',
    eligibleTitle: 'Первая покупка',
    eligible: 'Вы можете запросить возврат в течение 14 дней после первой покупки подписки или пакета токенов.',
    renewalsTitle: 'Продление подписки',
    renewals: 'Платежи за продление подписки не возвращаются, кроме случаев, когда возврат обязателен по применимому законодательству или услуга не была оказана по вине продавца.',
    cancelTitle: 'Отмена подписки',
    cancel: 'Отмените подписку в любой момент, чтобы остановить будущие продления. Оплаченный доступ сохранится до конца текущего расчётного периода. При отмене стоимость текущего периода не пересчитывается и не возвращается.',
    requestTitle: 'Как запросить возврат',
    request: 'Напишите нам или ответьте на письмо-квитанцию Paddle, указав данные покупки. При необходимости Paddle может запросить удостоверение личности. Одобренный возврат Paddle перечислит на исходный способ оплаты.',
    exceptionsTitle: 'Права по закону',
    exceptions: 'Эти условия не ограничивают права на возврат, предусмотренные обязательными нормами законодательства.',
  },
})
</script>

<style scoped>
.refund { margin: 0 auto; max-width: 820px; padding: 96px 24px 88px; }
article { font-size: var(--font-size-lg); line-height: 1.75; }
h1 { font-size: clamp(28px, 4vw, 38px); line-height: 1.15; }
h2 { font-size: var(--font-size-2xl); margin: 40px 0 12px; }
.updated { color: var(--color-muted); font-size: var(--font-size-small); }
a { color: var(--color-accent); }
</style>
