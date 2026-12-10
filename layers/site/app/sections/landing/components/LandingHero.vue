<template>
  <LandingIntro
    :post-title="t('description')"
    :pre-title="t('eyebrow')"
    :title="t('title')">
    <template #actions>
      <LandingActionButton
        class="telegram-action"
        :link="telegramBotUrl"
        :title="t('try_bot')"
        type="telegram" />
      <a
        class="guide"
        :href="guideUrl">
        {{ t('guide') }}
      </a>
    </template>
    <template #visual>
      <LandingCaptureExample />
    </template>
  </LandingIntro>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { useLocalePath } from '#imports'
import { useTelegramSignUpUrl } from '#layers/core/app/analytics/signUpSourceUrls/useTelegramSignUpUrl'
import { useI18n } from '#layers/core/app/i18n/useI18n'

import LandingActionButton from './LandingActionButton.vue'
import LandingCaptureExample from './LandingHero/components/LandingCaptureExample.vue'
import LandingIntro from './LandingIntro.vue'

const telegramBotUrl = useTelegramSignUpUrl()

const { locale, t } = useI18n({
  en: {
    description:
      'Reply /save to a client request in a linked Telegram group. Your team gets a task with the original message, photos and sender together on the board.',
    eyebrow: 'Laraue Boards for Telegram',
    guide: 'See how it works',
    title: 'Turn Telegram messages into tasks.',
    try_bot: 'Try it in Telegram',
  },
  ru: {
    description:
      'Ответьте /save на запрос клиента в привязанном чате\u00A0— на доске появится задача с\u00A0текстом, фото и\u00A0автором.',
    eyebrow: 'Laraue Boards для Telegram',
    guide: 'Как это работает',
    title: 'Из чата\u00A0— в\u00A0задачи.',
    try_bot: 'Попробовать в Telegram',
  },
})

const localePath = useLocalePath()
const guideUrl = computed(() =>
  localePath(
    {
      name: 'documentation-path',
      params: { path: ['use-cases', 'telegram-group-chat-task-board'] },
    },
    locale.value,
  ),
)
</script>

<style scoped>
.telegram-action {
  --btn-alt-bg: var(--color-action);
  --btn-alt-border: var(--color-action);
  --btn-alt-color: var(--color-on-action);
}

.guide {
  color: var(--color-text);
  font-weight: var(--font-weight-medium);
  padding: 12px;
  text-underline-offset: 4px;
}

/* On phones the button fills the column, with the link centered under it. */
@media (width <= 480px) {
  .telegram-action {
    justify-content: center;
    width: 100%;
  }

  .guide {
    margin: 0 auto;
    padding: 8px 12px;
  }
}
</style>
