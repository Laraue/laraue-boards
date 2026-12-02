<template>
  <SiteHeader />
  <main class="terms">
    <article class="article">
      <h1 class="title">{{ t('title') }}</h1>
      <p class="updated">{{ t('updated') }}</p>
      <p>{{ t('intro') }}</p>
      <h2>{{ t('section1') }}</h2>
      <p>{{ t('contactLine', { email }) }}</p>
      <ul>
        <li>{{ sellerDetails.name[locale] }}, {{ sellerDetails.status[locale] }}</li>
        <li>{{ t('registrationNumber') }}: {{ sellerDetails.registrationNumber }}</li>
        <li>{{ sellerDetails.address[locale] }}</li>
      </ul>
      <h2>{{ t('section2') }}</h2>
      <p>{{ t('section2Text1') }}</p>
      <p>{{ t('section2Text2') }}</p>
      <h2>{{ t('section3') }}</h2>
      <p>{{ t('section3Text1') }}</p>
      <p>{{ t('section3Text2') }}</p>
      <p>{{ t('section3Text3') }}</p>
      <h2>{{ t('section4') }}</h2>
      <p>{{ t('section4Text1') }}</p>
      <p>{{ t('section4Text2') }}</p>
      <h2>{{ t('section5') }}</h2>
      <p>{{ t('section5Text1', { email }) }}</p>
      <p>{{ t('section5Text2') }}</p>
      <p>{{ t('section5Text3', { email }) }}</p>
      <h2>{{ t('section6') }}</h2>
      <p>{{ t('section6Text1') }}</p>
      <p>{{ t('section6Text2') }}</p>
      <h2>{{ t('section7') }}</h2>
      <p>{{ t('section7Text1') }}</p>
      <p>{{ t('section7Text2') }}</p>
      <h2>{{ t('section8') }}</h2>
      <p>{{ t('section8Text1') }}</p>
      <p>{{ t('section8Text2') }}</p>
    </article>
  </main>
  <SiteFooter />
</template>

<script setup lang="ts">
import { useHead, useSeoMeta } from '#app'
import { useLocaleHead } from '#imports'
import { sellerDetails } from '#layers/core/app/constants/sellerDetails'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import SiteFooter from '#layers/core/app/public-shell/components/SiteFooter.vue'
import SiteHeader from '#layers/core/app/public-shell/components/SiteHeader.vue'

const { locale, t } = useI18n({
  en: {
    contactLine:
      'Contact: {email}. Paddle acts as Merchant of Record, processes payments, and handles applicable taxes and payment support.',
    intro:
      'This document is a public offer. It describes the terms on which you get access to Laraue Boards and how payment works. By paying for a plan you confirm that you have read and accepted these terms.',
    registrationNumber: 'Registration number',
    section1: '1. Seller',
    section2: '2. Subject of the agreement',
    section2Text1:
      'Laraue Boards is a web service and a Telegram bot for managing tasks: Kanban boards, cards, statuses, comments, attachments and teamwork inside organizations.',
    section2Text2:
      'Access is provided under the plans described in the Pricing section of boards.laraue.com. A plan includes the features of the service and the number of tokens stated in its description.',
    section3: '3. Price and payment',
    section3Text1:
      'All prices are shown in US dollars (USD). The final amount is shown at Paddle checkout, where available payment methods are listed.',
    section3Text2:
      'Paddle processes the payment as Merchant of Record. Payment details are handled by Paddle and are not stored by the seller.',
    section3Text3: 'Paddle issues payment receipts as Merchant of Record.',
    section4: '4. How the service is provided',
    section4Text1:
      'The service is provided electronically; there is no physical delivery. Access to the paid plan and its tokens are added to your account automatically after Paddle confirms payment.',
    section4Text2:
      'If access does not appear within an hour of payment, write to {email} and we will investigate.',
    section5: '5. Refunds and cancellation',
    section5Text1:
      "You may request a refund within 14 days of your first purchase of a subscription or token pack. Renewal payments are non-refundable, except where a refund is required by applicable law or the service was not provided through the seller's fault. Contact {email} or reply to your Paddle receipt. Paddle processes approved refunds to the original payment method.",
    section5Text2:
      'You can cancel a subscription at any time to stop future renewals. Your paid access remains active until the end of the current billing period. The current period is not prorated or refunded when you cancel.',
    section5Text3:
      'Paddle may request identity information when needed to process a payment or refund.',
    section6: '6. Ending use of the service',
    section6Text1:
      'You can stop using the service at any time. The paid period of a plan is not recalculated when you do.',
    section6Text2:
      "The seller may restrict access to the service if you break the law or these terms, in particular when you try to disrupt the service or reach other people's data.",
    section7: '7. Personal data',
    section7Text1:
      'The seller processes personal data in accordance with the privacy policy published at laraue.com/privacy.',
    section7Text2:
      'By paying for a plan you agree to the processing of the data needed for payment and for giving you access to the service.',
    section8: '8. Changes and disputes',
    section8Text1:
      'The seller may change this offer and the plans. New terms apply to payments made after the changes are published; a period that is already paid for does not change.',
    section8Text2: 'Disputes are settled by negotiation and, failing that, under applicable law.',
    title: 'Public offer',
    updated: 'Version of December 2, 2026',
  },
  ru: {
    contactLine:
      'Контакт: {email}. Paddle выступает в качестве Merchant of Record, обрабатывает платежи и отвечает за применимые налоги и поддержку платежей.',
    intro:
      'Настоящий документ является публичной офертой: он описывает условия, на которых вы получаете доступ к сервису Laraue Boards, и порядок оплаты. Оплата тарифа означает, что вы прочитали и приняли эти условия.',
    registrationNumber: 'Регистрационный номер',
    section1: '1. Продавец',
    section2: '2. Предмет договора',
    section2Text1:
      'Laraue Boards — веб-сервис и Telegram-бот для управления задачами: канбан-доски, карточки, статусы, комментарии, вложения и совместная работа в организациях.',
    section2Text2:
      'Доступ к сервису предоставляется по тарифам, описанным в разделе цен на boards.laraue.com. Тариф включает возможности сервиса и количество токенов, указанные в его описании.',
    section3: '3. Стоимость и оплата',
    section3Text1:
      'Все цены указаны в долларах США (USD). Итоговая сумма и доступные способы оплаты показываются при оформлении заказа через Paddle.',
    section3Text2:
      'Paddle обрабатывает платежи в качестве Merchant of Record. Платёжные данные обрабатывает Paddle; продавец их не хранит.',
    section3Text3: 'Paddle выдаёт подтверждения оплаты в качестве Merchant of Record.',
    section4: '4. Порядок оказания услуги',
    section4Text1:
      'Сервис оказывается в электронном виде, физическая доставка не предусмотрена. Доступ к оплаченному тарифу и токены зачисляются на аккаунт автоматически после подтверждения платежа Paddle.',
    section4Text2:
      'Если доступ не появился в течение часа после оплаты, напишите на {email}, и мы проверим ситуацию.',
    section5: '5. Возвраты и отмена подписки',
    section5Text1:
      'Вы можете запросить возврат в течение 14 дней после первой покупки подписки или пакета токенов. Платежи за продление не возвращаются, кроме случаев, когда возврат обязателен по применимому законодательству или услуга не была оказана по вине продавца. Напишите на {email} или ответьте на письмо-квитанцию Paddle. Одобренный возврат Paddle перечислит на исходный способ оплаты.',
    section5Text2:
      'Вы можете в любой момент отменить подписку, чтобы остановить будущие продления. Оплаченный доступ сохранится до конца текущего расчётного периода. При отмене стоимость текущего периода не пересчитывается и не возвращается.',
    section5Text3:
      'Paddle может запросить удостоверение личности, если это необходимо для обработки платежа или возврата.',
    section6: '6. Прекращение использования',
    section6Text1:
      'Вы можете прекратить использование сервиса в любой момент. Оплаченный период тарифа при этом не пересчитывается.',
    section6Text2:
      'Продавец вправе ограничить доступ к сервису при нарушении законодательства или условий этой оферты, в частности при попытках нарушить работу сервиса или получить доступ к чужим данным.',
    section7: '7. Персональные данные',
    section7Text1:
      'Продавец обрабатывает персональные данные в соответствии с политикой конфиденциальности на laraue.com/privacy.',
    section7Text2:
      'Оплачивая тариф, вы соглашаетесь на обработку данных, необходимых для оплаты и предоставления доступа к сервису.',
    section8: '8. Изменения и споры',
    section8Text1:
      'Продавец вправе изменять эту оферту и тарифы. Новые условия применяются к платежам после публикации изменений; уже оплаченный период не меняется.',
    section8Text2:
      'Споры решаются путём переговоров, а при недостижении согласия — в соответствии с применимым законодательством.',
    title: 'Публичная оферта',
    updated: 'Редакция от 2 декабря 2026 года',
  },
})

const { email } = sellerDetails
useHead(useLocaleHead())
useSeoMeta({ description: t('title'), title: t('title') })
</script>

<style scoped>
.terms {
  margin: 0 auto;
  max-width: 820px;
  padding: 96px 24px 88px;
}
.title {
  font-size: clamp(28px, 4vw, 38px);
  font-weight: var(--font-weight-extrabold);
  letter-spacing: -0.02em;
  line-height: 1.15;
}
.updated {
  color: var(--color-muted);
  font-size: var(--font-size-small);
  margin: 10px 0 28px;
}
.article {
  font-size: var(--font-size-lg);
  line-height: 1.75;
}
.article h2 {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-bold);
  letter-spacing: -0.01em;
  line-height: 1.3;
  margin: 40px 0 12px;
}
.article p {
  margin: 0 0 14px;
}
.article ul {
  list-style: disc;
  padding-left: 24px;
}
.article a {
  color: var(--color-accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
