<template>
  <LandingSection
    id="platform-heading"
    :post-title="t('pl_sub')"
    :title="t('pl_title')"
    type="alt">
    <div class="platforms-grid">
      <div class="platform-card tg">
        <div class="platform-card-header">
          <div class="platform-card-icon tg"><LandingIcon name="chat" /></div>
          <div>
            <div class="platform-card-name">{{ t('tg_name') }}</div>
            <div class="platform-card-tag">@msgboard_bot</div>
          </div>
        </div>
        <p class="platform-card-desc">{{ t('tg_desc') }}</p>
        <ul class="platform-card-features">
          <li>{{ t('tg_f1') }}</li>
          <li>{{ t('tg_f2') }}</li>
          <li>{{ t('tg_f3') }}</li>
          <li>{{ t('tg_f4') }}</li>
        </ul>
        <a
          class="platform-card-link tg"
          :href="telegramBotUrl"
          rel="noopener"
          target="_blank">
          @msgboard_bot
        </a>
      </div>

      <div class="platform-card web">
        <div class="platform-card-header">
          <div class="platform-card-icon web"><LandingIcon name="globe" /></div>
          <div>
            <div class="platform-card-name">{{ t('web_name') }}</div>
            <div class="platform-card-tag">boards.laraue.com</div>
          </div>
        </div>
        <p class="platform-card-desc">{{ t('web_desc') }}</p>
        <ul class="platform-card-features">
          <li>{{ t('web_f1') }}</li>
          <li>{{ t('web_f2') }}</li>
          <li>{{ t('web_f3') }}</li>
          <li>{{ t('web_f4') }}</li>
        </ul>
        <a
          class="platform-card-link web"
          href="/organizations">
          {{ t('open_webapp') }}
        </a>
      </div>

      <div class="platform-card mcp">
        <div class="platform-card-header">
          <div class="platform-card-icon mcp"><LandingIcon name="sparkle" /></div>
          <div>
            <div class="platform-card-name">{{ t('mcp_name') }}</div>
            <div class="platform-card-tag">{{ t('mcp_tag') }}</div>
          </div>
        </div>
        <p class="platform-card-desc">{{ t('mcp_desc') }}</p>
        <ul class="platform-card-features">
          <li>{{ t('mcp_f1') }}</li>
          <li>{{ t('mcp_f2') }}</li>
          <li>{{ t('mcp_f3') }}</li>
          <li>{{ t('mcp_f4') }}</li>
        </ul>
        <a
          class="platform-card-link mcp"
          href="/organizations">
          {{ t('mcp_cta') }}
        </a>
      </div>
    </div>
    <section
      aria-labelledby="tour-heading"
      class="walkthrough">
      <div>
        <h3 id="tour-heading">{{ t('walkthrough') }}</h3>
        <p>{{ t('tour_desc') }}</p>
      </div>
      <LandingVideo />
    </section>
  </LandingSection>
</template>

<script setup lang="ts">
import { useTelegramSignUpUrl } from '#layers/core/app/analytics/signUpSourceUrls/useTelegramSignUpUrl'
import { useI18n } from '#layers/core/app/i18n/useI18n'

import LandingIcon from './LandingIcon.vue'
import LandingSection from './LandingSection.vue'
import LandingVideo from './LandingVideo.vue'

const telegramBotUrl = useTelegramSignUpUrl()

const { t } = useI18n({
  en: {
    mcp_cta: 'Get an API key',
    mcp_desc:
      'Connect Claude or any MCP-compatible agent straight to your boards over the Model Context Protocol. Create a personal API key and the agent can act on your behalf.',
    mcp_f1: 'Read, create, edit and move issues',
    mcp_f2: 'Attach and download files',
    mcp_f3: 'Scoped to your own permissions',
    mcp_f4: 'Works with Claude and any MCP client',
    mcp_name: 'MCP / AI Agents',
    mcp_tag: 'boards.laraue.com/boards-mcp/mcp',
    open_webapp: 'Web App',
    pl_sub:
      'Start in Telegram, continue in the browser, hand the routine to an AI agent. Your boards are always in sync.',
    pl_title: 'Telegram, web app and AI agents',
    tg_desc:
      'Access your boards inside Telegram without leaving the app. Forward any message to the bot and it lands on your board in seconds.',
    tg_f1: 'Forward messages from any chat',
    tg_f2: 'Native iOS & Android feel',
    tg_f3: 'Instant — nothing to install',
    tg_f4: 'The same boards as the web app',
    tg_name: 'Telegram Mini App',
    tour_desc: 'See how Telegram, the board and an AI agent work together in 90 seconds.',
    walkthrough: 'Watch the product tour',
    web_desc:
      'Full-featured Kanban in the browser. Sign in with Telegram or Google — no separate registration. Works on desktop and mobile.',
    web_f1: 'Telegram or Google sign-in — no password',
    web_f2: 'Full drag-and-drop Kanban',
    web_f3: 'Organization & permission management',
    web_f4: 'Large screen — see more, do more',
    web_name: 'Web App',
  },
  ru: {
    mcp_cta: 'Получить API-ключ',
    mcp_desc:
      'Подключите Claude или другой MCP-совместимый агент к своим доскам по протоколу Model Context Protocol. Создайте личный API-ключ, и агент сможет работать от вашего имени.',
    mcp_f1: 'Просмотр, создание, изменение и перемещение задач',
    mcp_f2: 'Прикрепление и скачивание файлов',
    mcp_f3: 'Агенту доступно только то, что доступно вам',
    mcp_f4: 'Работает с Claude и любым MCP-клиентом',
    mcp_name: 'MCP / ИИ-агенты',
    mcp_tag: 'boards.laraue.com/boards-mcp/mcp',
    open_webapp: 'Веб-приложение',
    pl_sub:
      'Начните в Telegram, продолжите в браузере, а рутину поручите ИИ-агенту. Доски везде одни и те же.',
    pl_title: 'Telegram, веб-приложение и ИИ-агенты',
    tg_desc:
      'Доски прямо в Telegram. Перешлите боту любое сообщение — оно сразу появится на доске.',
    tg_f1: 'Пересылка из любого чата',
    tg_f2: 'Работает в Telegram на iOS и Android',
    tg_f3: 'Ничего не нужно устанавливать',
    tg_f4: 'Те же доски, что в веб-приложении',
    tg_name: 'Telegram Mini App',
    tour_desc: 'Посмотрите, как команда работает с Telegram, доской и ИИ-агентом.',
    walkthrough: 'Boards за полторы минуты',
    web_desc:
      'Полноценный канбан в браузере. Вход через Telegram или Google без отдельной регистрации. Работает на компьютере и телефоне.',
    web_f1: 'Вход через Telegram или Google — без пароля',
    web_f2: 'Перетаскивание карточек',
    web_f3: 'Организации и права доступа',
    web_f4: 'Удобно на большом экране',
    web_name: 'Веб-приложение',
  },
})
</script>

<style scoped>
#platform-heading :deep(.heading-title) {
  max-width: none;
  white-space: normal;
}

#platform-heading :deep(.heading-sub) {
  font-size: clamp(1.125rem, 1.6vw, 1.375rem);
  line-height: 1.5;
  margin-top: 12px;
  max-width: 60ch;
  text-wrap: balance;
}

.platforms-grid {
  /* One strip split by hairlines: three doors into the same boards. */
  background: var(--color-border-surface);
  border: 1px solid var(--color-border-surface);
  border-radius: 20px;
  display: grid;
  gap: 1px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  overflow: hidden;
}

.platform-card {
  background: var(--color-surface);
  display: flex;
  flex-direction: column;
  padding: 36px;
}

/* The agent is the newest way in, so its card is the one inverted. */
.platform-card.mcp {
  --card-muted: color-mix(in srgb, var(--color-background) 72%, var(--color-text));

  background: var(--color-text);
  color: var(--color-background);
}

.platform-card-header {
  align-items: center;
  display: flex;
  gap: 14px;
  margin-bottom: 20px;
}

.platform-card-icon {
  align-items: center;
  background: var(--color-accent-soft);
  border-radius: 12px;
  color: var(--color-accent);
  display: flex;
  flex-shrink: 0;
  height: 48px;
  justify-content: center;
  width: 48px;
}

.mcp .platform-card-icon {
  background: color-mix(in srgb, var(--color-background) 14%, transparent);
  color: var(--color-background);
}

.platform-card-icon :deep(.landing-icon) {
  height: 24px;
  width: 24px;
}

.platform-card-name {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-semibold);
  letter-spacing: -0.01em;
}

.platform-card-tag {
  color: var(--card-muted, var(--color-muted));
  font-family: var(--font-family-mono);
  font-size: var(--font-size-sm);
  margin-top: 2px;
  overflow-wrap: anywhere;
}

.platform-card-desc {
  color: var(--card-muted, var(--color-muted));
  flex: 1;
  font-size: var(--font-size-lg);
  line-height: 1.6;
  margin-bottom: 24px;
}

.platform-card-features {
  list-style: none;
  margin: 0 0 24px;
  padding: 0;
}

.platform-card-features li {
  font-size: var(--font-size-md);
  line-height: 1.45;
  padding-block: 10px;
}

.platform-card-features li + li {
  border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
}

.platform-card-link {
  align-items: center;
  align-self: flex-start;
  color: var(--color-accent);
  display: inline-flex;
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  min-height: var(--control-height);
  text-decoration: none;
}

.platform-card-link:hover {
  color: var(--color-accent-hover);
}

.platform-card-link.mcp {
  background: var(--color-background);
  border-radius: var(--radius-control);
  color: var(--color-text);
  min-height: 40px;
  padding: 0 16px;
}

.platform-card-link.mcp:hover {
  background: color-mix(in srgb, var(--color-background) 88%, var(--color-text));
  color: var(--color-text);
}

/* Inverting on a dark page would make a glaring white block; there the card is tinted instead. */
:root[data-theme='dark'] .platform-card.mcp {
  --card-muted: var(--color-muted);

  background: color-mix(in srgb, var(--color-accent) 14%, var(--color-surface));
  color: var(--color-text);
}

:root[data-theme='dark'] .mcp .platform-card-icon {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

:root[data-theme='dark'] .platform-card-link.mcp {
  background: var(--color-action);
  color: var(--color-on-action);
}

:root[data-theme='dark'] .platform-card-link.mcp:hover {
  background: var(--color-action-hover);
  color: var(--color-on-action);
}

@media (width <= 1000px) {
  .platforms-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (width <= 560px) {
  .platform-card {
    padding: 22px;
  }
}
.walkthrough {
  align-items: center;
  border-radius: 18px;
  color: var(--color-text);
  display: grid;
  gap: clamp(24px, 4vw, 64px);
  margin: clamp(56px, 9vw, 128px) auto 0;
  max-width: 1000px;
  text-align: center;
}

.walkthrough h3 {
  font-size: clamp(1.8rem, 3.6vw, 3.4rem);
  letter-spacing: -0.04em;
  line-height: 1.05;
}

.walkthrough p {
  color: var(--color-muted);
  line-height: 1.55;
  margin-top: 14px;
}

@media (width <= 720px) {
  .walkthrough {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
