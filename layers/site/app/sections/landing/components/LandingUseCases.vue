<template>
  <section
    aria-labelledby="capture-stories"
    class="stories">
    <LandingHeading
      id="capture-stories"
      :title="t('title')" />
    <div
      :aria-label="t('title')"
      class="story-choices"
      role="group">
      <button
        v-for="example in examples"
        :key="example.mode"
        aria-controls="story-panel"
        :aria-pressed="active.mode === example.mode"
        type="button"
        @click="active = example">
        <span class="full-label">{{ t(example.title) }}</span>
        <span class="short-label">{{ t(example.mode) }}</span>
      </button>
    </div>
    <div
      id="story-panel"
      class="story-panel">
      <div>
        <h3>{{ t(active.title) }}</h3>
        <p>{{ t(active.description) }}</p>
        <a
          :href="
            localePath({ name: 'documentation-path', params: { path: [...active.path] } }, locale)
          ">
          {{ t(active.guide) }}
        </a>
      </div>
      <div class="chat"><TelegramChatPreview :mode="active.mode" /></div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { useLocalePath } from '#imports'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import TelegramChatPreview from '#layers/site/app/shared/components/TelegramChatPreview.vue'

import LandingHeading from './LandingHeading.vue'

const examples = [
  {
    description: 'team_desc',
    guide: 'team_guide',
    mode: 'link',
    path: ['integrations', 'telegram-chat-settings'],
    title: 'team',
  },
  {
    description: 'brief_desc',
    guide: 'brief_guide',
    mode: 'artwork',
    path: ['features', 'media'],
    title: 'brief',
  },
] as const
const active = ref<(typeof examples)[number]>(examples[0])
const localePath = useLocalePath()
const { locale, t } = useI18n({
  en: {
    artwork: 'Files & briefs',
    brief: 'Keep files with the brief',
    brief_desc:
      'Save a client’s artwork and caption together so the designer can open the task and see exactly what was requested.',
    brief_guide: 'How photo attachments work',
    link: 'Chat routing',
    team: 'Route requests from client chats',
    team_desc:
      'Several chats can feed one board: set a destination for each chat or let teammates choose the board or column when they save.',
    team_guide: 'Explore chat settings',
    title: 'Bring client requests onto the board.',
  },
  ru: {
    artwork: 'Файлы и ТЗ',
    brief: 'Сохраняйте файлы вместе с заданием',
    brief_desc:
      'Сохраните иллюстрацию вместе с подписью клиента, чтобы дизайнер сразу увидел в задаче и материал, и пожелания к нему.',
    brief_guide: 'Как работают вложения',
    link: 'Привязка чатов',
    team: 'Направляйте запросы из клиентских чатов',
    team_desc:
      'Задачи из нескольких чатов могут попадать на одну доску: задайте место для каждого чата или позвольте команде выбрать доску или колонку при сохранении.',
    team_guide: 'Настройки привязанного чата',
    title: 'Соберите запросы клиентов на доске.',
  },
})
</script>

<style scoped>
.stories {
  margin: auto;
  max-width: 1360px;
  padding: clamp(56px, 8vw, 112px) clamp(16px, 3vw, 32px);
}
.story-choices {
  border-bottom: 1px solid var(--color-divider);
  display: flex;
  gap: 24px;
  margin-block: 24px 32px;
}
.story-choices button {
  background: transparent;
  border: 0;
  border-bottom: 2px solid transparent;
  color: var(--color-muted);
  cursor: pointer;
  font: inherit;
  padding-block: 12px;
}
.story-choices [aria-pressed='true'] {
  border-color: currentColor;
  color: var(--color-accent);
}
.story-panel {
  align-items: start;
  display: grid;
  gap: clamp(24px, 6vw, 80px);
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr);
}
.story-panel h3 {
  font-size: clamp(1.45rem, 2vw, 2rem);
  letter-spacing: -0.035em;
}
.story-panel p {
  color: var(--color-muted);
  line-height: 1.65;
  margin-block: 12px 20px;
  max-width: 43ch;
}
.story-panel a {
  color: var(--color-accent);
  text-underline-offset: 4px;
}
.chat {
  border: 1px solid var(--color-border);
  border-radius: 12px;
  overflow: hidden;
}
@media (width <= 720px) {
  .story-panel {
    grid-template-columns: minmax(0, 1fr);
  }
}
.short-label {
  display: none;
}
@media (width <= 600px) {
  .full-label {
    display: none;
  }
  .short-label {
    display: inline;
  }
  .story-choices {
    display: grid;
    gap: 0;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-block: 16px 22px;
  }
  .story-choices button {
    min-height: 44px;
  }
}
</style>
