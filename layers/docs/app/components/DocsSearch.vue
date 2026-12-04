<template>
  <div
    :aria-label="t('label')"
    class="search"
    role="search">
    <label class="search-field">
      <IconSearch aria-hidden="true" />
      <input
        v-model="query"
        :aria-label="t('label')"
        maxlength="200"
        :placeholder="t('label')"
        type="search"
        @keydown.esc="query = ''" />
    </label>
    <p
      v-if="query.trim()"
      role="status">
      {{
        t(status === 'ready' ? (results.length ? 'found' : 'empty') : status, {
          count: results.length,
        })
      }}
    </p>
    <ul v-if="status === 'ready' && query.trim() && results.length">
      <li
        v-for="result in results"
        :key="result.path.join('/')">
        <NuxtLink
          :to="localePath({ name: 'documentation-path', params: { path: result.path } }, locale)"
          @click="query = ''">
          {{ result.title }}
        </NuxtLink>
      </li>
    </ul>
  </div>
  <slot v-if="!query.trim()" />
</template>

<script setup lang="ts">
import { IconSearch } from '@tabler/icons-vue'
import { ref, watch } from 'vue'

import { NuxtLink } from '#components'
import { useLocalePath } from '#imports'
import { useI18n, type Locale } from '#layers/core/app/i18n/useI18n'

import type { DocLink } from '../../shared/DocsContent.types'
import type { DocsPageDeps } from '../DocsPage.deps'

const props = defineProps<{ locale: Locale; search: DocsPageDeps['search'] }>()
const localePath = useLocalePath()
const { t } = useI18n(
  {
    en: {
      empty: 'No matching articles.',
      error: 'Search is unavailable. Please try again.',
      found: 'Articles found: {count}',
      label: 'Search documentation',
      loading: 'Searching…',
    },
    ru: {
      empty: 'Статьи не найдены.',
      error: 'Поиск недоступен. Попробуйте ещё раз.',
      found: 'Найдено статей: {count}',
      label: 'Поиск по документации',
      loading: 'Идёт поиск…',
    },
  },
  props.locale,
)

const query = ref('')
const results = ref<DocLink[]>([])
const status = ref<'error' | 'loading' | 'ready'>('ready')

watch(
  () => query.value.trim(),
  (term, _, onCleanup) => {
    results.value = []
    if (!term) {
      status.value = 'ready'
      return
    }
    status.value = 'loading'
    let current = true
    const timer = setTimeout(async () => {
      try {
        const matches = await props.search(props.locale, term)
        if (current) {
          results.value = matches
          status.value = 'ready'
        }
      } catch {
        if (current) {
          status.value = 'error'
        }
      }
    }, 180)
    onCleanup(() => {
      current = false
      clearTimeout(timer)
    })
  },
)
</script>

<style scoped>
.search {
  margin-bottom: 16px;
}
.search-field {
  align-items: center;
  background: var(--color-workspace);
  border-radius: var(--radius-control);
  color: var(--color-muted);
  display: flex;
  gap: 6px;
  padding-inline: 10px;
}
.search-field:focus-within {
  box-shadow: inset 0 0 0 2px var(--color-focus);
}
.search-field svg {
  flex: none;
  height: 16px;
  width: 16px;
}
.search-field input {
  background: transparent;
  border: 0;
  color: var(--color-text);
  flex: 1;
  font: inherit;
  font-size: var(--font-size-body);
  font-weight: 400;
  max-width: none;
  min-height: 36px;
  min-width: 0;
  outline: none;
  padding-inline-start: 0;
}
input::placeholder {
  color: var(--color-muted);
}
p {
  color: var(--color-muted);
  font-size: var(--font-size-small);
  margin-block: 14px 8px;
}
ul {
  border-inline-start: 1px solid var(--color-divider);
  list-style: none;
  margin: 0;
  padding: 0;
}
a {
  color: var(--color-text);
  display: block;
  font-size: var(--font-size-body);
  line-height: 1.4;
  padding: 6px 12px;
  text-decoration: none;
}
a:hover,
a:focus-visible {
  color: var(--color-accent);
  text-decoration: underline;
}
@media (width <= 860px) {
  .search {
    margin: 0;
  }
  .search-field {
    background: transparent;
    padding-inline: 14px;
  }
  .search-field input {
    font-size: 1rem;
    min-height: 44px;
  }
  p,
  ul {
    margin-inline: 14px;
  }
  ul,
  p:last-child {
    margin-bottom: 12px;
  }
}
</style>
