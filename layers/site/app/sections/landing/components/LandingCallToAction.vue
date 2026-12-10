<template>
  <section
    class="cta-section"
    :class="variant">
    <div class="cta-inner">
      <div class="cta-copy">
        <BrandLogo class="cta-brand" />
        <h2 class="cta-title">{{ texts.title }}</h2>
        <p class="cta-sub">{{ texts.sub }}</p>
      </div>
      <div class="cta-actions">
        <LandingActionButton
          :link="telegramBotUrl"
          :title="t('try_bot')"
          type="telegram" />
        <LandingActionButton
          v-if="variant === 'final'"
          link="/organizations"
          :title="t('open_app')"
          type="site" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { useTelegramSignUpUrl } from '#layers/core/app/analytics/signUpSourceUrls/useTelegramSignUpUrl'
import BrandLogo from '#layers/core/app/branding/BrandLogo.vue'
import { useI18n } from '#layers/core/app/i18n/useI18n'

import LandingActionButton from './LandingActionButton.vue'

const props = defineProps<{
  variant: 'final' | 'start'
}>()

const telegramBotUrl = useTelegramSignUpUrl()

const { t } = useI18n({
  en: {
    cta2_sub: "It's already in your Telegram. Open the bot and try it — no signup, no setup.",
    cta2_title: 'Send your first message\nright now',
    cta_sub: 'Free to start. Works in 30 seconds.',
    cta_title: 'Your work deserves\nbetter than chat history',
    open_app: 'Open App',
    try_bot: 'Try it in Telegram',
  },
  ru: {
    cta2_sub: 'Бот уже в Telegram: откройте его и попробуйте, без регистрации и настройки.',
    cta2_title: 'Отправьте первое сообщение\nпрямо сейчас',
    cta_sub: 'Бесплатный старт за полминуты.',
    cta_title: 'Пусть заметки не теряются\nв переписке',
    open_app: 'Открыть приложение',
    try_bot: 'Попробовать в Telegram',
  },
})

const texts = computed(() =>
  props.variant === 'start'
    ? { sub: t('cta2_sub'), title: t('cta2_title') }
    : { sub: t('cta_sub'), title: t('cta_title') },
)
</script>

<style scoped>
.cta-section {
  --btn-alt-bg: var(--color-action);
  --btn-alt-color: var(--color-on-action);
  --btn-site-bg: transparent;
  --btn-site-hover: var(--color-accent-soft);
  --btn-site-color: var(--color-text);
  background: color-mix(in srgb, var(--color-action) 10%, var(--color-background));
  border-block: 1px solid var(--color-divider);
  padding: clamp(32px, 5vw, 64px) 24px;
}

.cta-inner {
  align-items: center;
  display: grid;
  gap: 32px 64px;
  grid-template-columns: minmax(0, 1fr) auto;
  margin: 0 auto;
  max-width: 1312px;
}

.cta-brand {
  margin-bottom: 18px;
  width: fit-content;
}

.final .cta-brand {
  margin-inline: auto;
}

.cta-title {
  font-size: clamp(32px, 4.4vw, 60px);
  font-weight: var(--font-weight-bold);
  letter-spacing: -0.035em;
  line-height: 1.04;
  margin-bottom: 20px;
  text-wrap: balance;
}

.cta-sub {
  color: var(--color-muted);
  font-size: var(--font-size-xl);
  line-height: 1.6;
  max-width: 34em;
}

.cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

@media (width > 900px) {
  .cta-title {
    white-space: pre-line;
  }
}

@media (width <= 900px) {
  .cta-section {
    padding: 72px 16px;
  }

  .cta-inner {
    grid-template-columns: minmax(0, 1fr);
  }
}
.final {
  padding-block: clamp(64px, 9vw, 128px);
  text-align: center;
}
.final .cta-inner {
  display: grid;
  grid-template-columns: 1fr;
  justify-items: center;
}
.final .cta-sub {
  margin-inline: auto;
}
.final .cta-actions {
  justify-content: center;
}
.start .cta-title {
  font-size: clamp(1.65rem, 3vw, 2.65rem);
  white-space: normal;
}
@media (width <= 600px) {
  .cta-section {
    padding: 32px 16px;
  }
  .cta-inner {
    gap: 20px;
  }
  .cta-brand {
    margin-bottom: 12px;
  }
  .cta-title {
    line-height: 1.12;
    margin-bottom: 10px;
  }
  .cta-sub {
    font-size: 1rem;
    line-height: 1.5;
  }
  .cta-actions {
    flex-direction: column;
    gap: 4px;
    width: 100%;
  }
  .cta-actions > a {
    justify-content: center;
  }
}
</style>
