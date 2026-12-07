<template>
  <LandingSection
    :post-title="t('feat_sub')"
    :title="t('feat_title')"
    type="plain">
    <div class="feature-columns">
      <section
        v-for="group in groups"
        :key="group"
        class="feature-column">
        <div
          aria-hidden="true"
          class="preview"
          inert>
          <TelegramChatPreview
            v-if="group === 'capture'"
            mode="receipt" />
          <BoardsProductPreview
            v-else
            :view="group === 'organize' ? 'filter' : 'discussion'" />
        </div>
        <h3>{{ t(group) }}</h3>
        <ul>
          <li
            v-for="feature in features.filter((item) => item.group === group)"
            :key="feature.title">
            <NuxtLink :to="feature.link">{{ feature.title }}</NuxtLink>
          </li>
        </ul>
      </section>
    </div>
  </LandingSection>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { NuxtLink } from '#components'
import { useLocalePath } from '#imports'
import { githubRepositoryUrl } from '#layers/core/app/constants/links'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import BoardsProductPreview from '#layers/site/app/shared/components/BoardsProductPreview.vue'
import TelegramChatPreview from '#layers/site/app/shared/components/TelegramChatPreview.vue'

import LandingSection from './LandingSection.vue'

const { locale, t } = useI18n({
  en: {
    capture: 'Capture in Telegram',
    f1t: 'Visual Kanban Boards',
    f2t: 'Telegram message to task',
    f3t: 'Media and albums',
    f4t: 'Edits sync back',
    f5t: 'Spaces and issue keys',
    f6t: 'Custom attributes',
    f7t: 'Organization & permissions',
    f8t: 'Sign in with Telegram or Google',
    f9t: 'Source available',
    f10t: 'AI-cleaned cards',
    f11t: 'Search from any chat',
    feat_sub: 'Explore the tools behind each step and open a guide for the details.',
    feat_title: 'How your team works with Boards',
    organize: 'Organize the board',
    share: 'Work together',
  },
  ru: {
    capture: 'Сохранение из Telegram',
    f1t: 'Канбан-доски',
    f2t: 'Задача из сообщения Telegram',
    f3t: 'Фото, видео и альбомы',
    f4t: 'Изменения переносятся',
    f5t: 'Пространства и номера задач',
    f6t: 'Свои атрибуты',
    f7t: 'Организации и права',
    f8t: 'Вход через Telegram или Google',
    f9t: 'Код на GitHub',
    f10t: 'ИИ наводит порядок в карточках',
    f11t: 'Поиск из любого чата',
    feat_sub: 'Выберите этап работы и откройте подробное руководство по нужной функции.',
    feat_title: 'Как команда работает с Boards',
    organize: 'Порядок на доске',
    share: 'Командная работа',
  },
})

const localePath = useLocalePath()
const docs = (path: string): string =>
  localePath({ name: 'documentation-path', params: { path: path.split('/') } }, locale.value)

const groups = ['capture', 'organize', 'share'] as const

type Group = (typeof groups)[number]

const features = computed<{ group: Group; link: string; title: string }[]>(() => [
  {
    group: 'organize',
    link: docs('getting-started/quick-start'),
    title: t('f1t'),
  },
  {
    group: 'capture',
    link: docs('working-alone/telegram-messages'),
    title: t('f2t'),
  },
  {
    group: 'capture',
    link: docs('features/media'),
    title: t('f3t'),
  },
  {
    group: 'capture',
    link: docs('integrations/telegram-save-modes'),
    title: t('f4t'),
  },
  {
    group: 'organize',
    link: docs('features/card-keys'),
    title: t('f5t'),
  },
  {
    group: 'organize',
    link: docs('features/attributes'),
    title: t('f6t'),
  },
  {
    group: 'share',
    link: docs('concepts/organizations'),
    title: t('f7t'),
  },
  {
    group: 'share',
    link: docs('getting-started/authorization'),
    title: t('f8t'),
  },
  {
    group: 'share',
    link: githubRepositoryUrl,
    title: t('f9t'),
  },
  {
    group: 'capture',
    link: docs('integrations/telegram-save-modes'),
    title: t('f10t'),
  },
  {
    group: 'capture',
    link: docs('features/search'),
    title: t('f11t'),
  },
])
</script>

<style scoped>
/* A peek at the product, not the whole screen: the mockup fades out at the bottom instead of being cut
   off mid-card, so it doesn't look like the heading below is covering it. */
.preview {
  background: var(--color-surface);
  border: 1px solid var(--color-divider);
  border-bottom: 0;
  border-radius: 12px 12px 0 0;
  height: 220px;
  margin-bottom: 20px;
  mask-image: linear-gradient(to bottom, #000 55%, transparent);
  overflow: hidden;
}
.feature-columns {
  display: grid;
  gap: clamp(24px, 3vw, 48px);
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.feature-column h3 {
  font-size: clamp(1.45rem, 2vw, 2rem);
  letter-spacing: -0.035em;
  margin: 0 0 16px;
}
.feature-column ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.feature-column a {
  color: var(--color-accent);
  display: inline-block;
  padding-block: 7px;
  text-underline-offset: 3px;
}
@media (width <= 760px) {
  .feature-columns {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
