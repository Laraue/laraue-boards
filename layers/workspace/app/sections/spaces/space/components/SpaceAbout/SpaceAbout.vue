<template>
  <BaseDialog
    ref="dialog"
    :close-label="t('close')"
    size="wide"
    :title="title">
    <div class="space-about-body">
      <!-- eslint-disable vue/no-v-html -- sanitized by renderMarkdown -->
      <div
        v-if="about.description"
        class="markdown"
        v-html="renderMarkdown(about.description)" />
      <!-- eslint-enable vue/no-v-html -->
      <section v-if="about.links.length">
        <h3 class="links-heading">{{ t('links') }}</h3>
        <ul class="space-about-links">
          <li
            v-for="link in about.links"
            :key="link.id">
            <a
              class="space-about-link"
              :href="link.url"
              rel="noopener noreferrer"
              target="_blank">
              <!-- eslint-disable-next-line vue/no-v-html -- plain text, escaped by renderMarkdownAsText -->
              <span v-html="renderMarkdownAsText(link.description)" />
              <IconExternalLink aria-hidden="true" />
            </a>
          </li>
        </ul>
      </section>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import { IconExternalLink } from '@tabler/icons-vue'
import { useTemplateRef } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseDialog from '#layers/core/app/ui/components/BaseDialog.vue'
import {
  renderMarkdown,
  renderMarkdownAsText,
} from '#layers/workspace/app/shared/utils/renderMarkdown'

import type { SpaceAboutViewModel } from './SpaceAbout.types'

defineProps<{
  about: SpaceAboutViewModel
  title: string
}>()

const { t } = useI18n({
  en: {
    close: 'Close',
    links: 'Links',
  },
  ru: {
    close: 'Закрыть',
    links: 'Ссылки',
  },
})

const dialog = useTemplateRef('dialog')
defineExpose({ open: () => dialog.value?.open() })
</script>

<style scoped>
.space-about-body {
  display: grid;
  gap: var(--space-4);
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
}

.markdown {
  overflow-x: auto;
}

.markdown + section {
  border-top: 1px solid var(--color-divider);
  padding-top: var(--space-4);
}

.links-heading {
  color: var(--color-muted);
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-medium);
  margin: 0 0 var(--space-1);
}

.space-about-links {
  display: grid;
  gap: var(--space-1);
  list-style: none;
  margin: 0;
  padding: 0;
}

.space-about-link {
  align-items: center;
  border-radius: var(--radius-control);
  color: var(--color-accent);
  display: flex;
  font-weight: var(--font-weight-medium);
  gap: var(--space-2);
  justify-content: space-between;
  margin: 0 calc(-1 * var(--space-2));
  min-width: 0;
  padding: var(--space-1) var(--space-2);
  text-decoration: none;
}

.space-about-link:focus-visible {
  box-shadow: var(--shadow-focus);
  outline: none;
}

.space-about-link > svg {
  color: var(--color-muted);
  flex: none;
  height: 14px;
  width: 14px;
}

.space-about-link > span {
  min-width: 0;
  overflow-wrap: anywhere;
}

@media (hover: hover) and (pointer: fine) {
  .space-about-link:hover {
    background: var(--color-row-hover);
  }
}
</style>
