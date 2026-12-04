<template>
  <section
    aria-labelledby="board-story"
    class="workspace">
    <div class="spread">
      <div class="intro">
        <h2 id="board-story">{{ t('title') }}</h2>
        <p>{{ t('description') }}</p>
      </div>
      <div class="board-stage">
        <div class="sidebar">
          <strong class="organization">Acme Studio</strong>
          <span class="spaces-label">{{ t('spaces') }}</span>
          <ul class="spaces">
            <li class="selected">
              <IconFolderOpen aria-hidden="true" />
              {{ t('webShop') }}
            </li>
            <li>
              <IconFolder aria-hidden="true" />
              {{ t('studio') }}
            </li>
          </ul>
        </div>
        <BoardsProductPreview
          class="board-preview"
          view="board" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { IconFolder, IconFolderOpen } from '@tabler/icons-vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BoardsProductPreview from '#layers/site/app/shared/components/BoardsProductPreview.vue'

const { t } = useI18n({
  en: {
    description:
      'Give each client a space and each project a board. The request from Telegram lands alongside the work already underway, with an issue key you can share back in chat.',
    spaces: 'Spaces',
    studio: 'Design Studio',
    title: 'From the chat to the release board.',
    webShop: 'Web Shop',
  },
  ru: {
    description:
      'Создайте пространство для каждого клиента и доску для каждого проекта. Просьба из Telegram появится рядом с текущими задачами. Номером задачи удобно поделиться в чате.',
    spaces: 'Пространства',
    studio: 'Дизайн-студия',
    title: 'Из чата на доску релиза.',
    webShop: 'Магазин',
  },
})
</script>

<style scoped>
.workspace {
  background: color-mix(in srgb, #8b9f85 18%, var(--color-background));
  border-block: 1px solid var(--color-divider);
  color: var(--color-text);
}

.spread {
  align-items: center;
  display: grid;
  gap: clamp(30px, 5vw, 80px);
  grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.5fr);
  margin: auto;
  max-width: 1360px;
  padding: clamp(64px, 7vw, 106px) clamp(16px, 3vw, 32px);
}

.intro h2 {
  font-size: clamp(2.25rem, 4.6vw, 4.6rem);
  letter-spacing: -0.05em;
  line-height: 1.02;
  text-wrap: balance;
}

.intro p {
  color: var(--color-muted);
  font-size: 1.1rem;
  line-height: 1.65;
  margin-top: 20px;
  max-width: 42ch;
}

.board-stage {
  background: white;
  border: 1px solid #cdd7e4;
  border-radius: 12px;
  box-shadow: 0 12px 36px rgb(31 54 94 / 9%);
  display: grid;
  grid-template-columns: minmax(128px, 24%) minmax(0, 1fr);
}

.sidebar {
  background: #f6f8fb;
  border-inline-end: 1px solid #dce2ea;
  border-radius: 12px 0 0 12px;
  color: #28354a;
  padding: 14px 10px;
}

.organization,
.spaces-label {
  display: block;
  padding-inline: 6px;
}

.organization {
  font-size: 0.94rem;
}

.spaces-label {
  color: #586578;
  font-size: 0.76rem;
  margin-block: 22px 6px;
}

.spaces {
  display: grid;
  gap: 3px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.spaces li {
  align-items: center;
  border-radius: 5px;
  display: flex;
  font-size: 0.84rem;
  gap: 7px;
  padding: 6px;
}

.spaces svg {
  flex: none;
  height: 16px;
  width: 16px;
}

.selected {
  background: #e3ebfa;
  color: #2a539a;
  font-weight: 600;
}

.board-preview {
  border: 0;
  border-radius: 0 12px 12px 0;
}

@media (width <= 960px) {
  .spread {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (width <= 600px) {
  .board-stage {
    grid-template-columns: minmax(0, 1fr);
  }
  .sidebar {
    border-inline-end: 0;
    border-bottom: 1px solid #dce2ea;
    border-radius: 12px 12px 0 0;
  }
  .spaces-label {
    margin-block: 10px 4px;
  }
  .spaces {
    display: flex;
    flex-wrap: wrap;
  }
  .board-preview {
    border-radius: 0 0 12px 12px;
  }
}
</style>
