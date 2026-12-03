<template>
  <div class="copy-sources">
    <BaseInput
      :aria-label="t('search')"
      :model-value="search"
      :placeholder="t('search')"
      type="search"
      @keydown.enter.prevent
      @update:model-value="updateSearch" />
    <p class="muted">{{ t('hint') }}</p>
    <p
      v-if="loading"
      role="status">
      {{ t('loading') }}
    </p>
    <div
      v-else-if="failed"
      role="status">
      {{ t('failed') }}
      <BaseButton @click="retry++">{{ t('retry') }}</BaseButton>
    </div>
    <template v-else>
      <ul v-if="result.boards.length">
        <li
          v-for="board in result.boards"
          :key="board.id">
          <BaseButton
            menu
            @click="emit('copy', board.statuses)">
            <span class="source-label">
              <span class="source-heading">
                <strong>{{ board.name }}</strong>
                <span class="source-space">{{ board.spaceName }}</span>
              </span>
              <small>
                {{ board.statuses.map((status) => status.name).join(' → ') || t('emptyBoard') }}
              </small>
            </span>
          </BaseButton>
        </li>
      </ul>
      <p
        v-else
        role="status">
        {{ t('empty') }}
      </p>
      <PaginationControl
        :has-next-page="result.hasNextPage"
        :page="page"
        @update:page="page = $event" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import BaseInput from '#layers/core/app/ui/components/BaseInput.vue'
import PaginationControl from '#layers/workspace/app/shared/components/PaginationControl.vue'

import type { BoardStatus, CreateBoardPageDeps } from '../CreateBoardPage.deps'

const props = defineProps<{ searchBoards: CreateBoardPageDeps['searchBoards'] }>()
const emit = defineEmits<{ copy: [statuses: BoardStatus[]] }>()
const { t } = useI18n({
  en: {
    empty: 'No matching boards.',
    emptyBoard: 'No statuses',
    failed: 'Could not load boards.',
    hint: 'Choose a board to replace the current statuses with its columns.',
    loading: 'Loading boards…',
    retry: 'Try again',
    search: 'Search boards across spaces',
  },
  ru: {
    empty: 'Доски не найдены.',
    emptyBoard: 'Нет статусов',
    failed: 'Не удалось загрузить доски.',
    hint: 'Выберите доску, чтобы заменить текущие статусы её колонками.',
    loading: 'Загрузка досок…',
    retry: 'Повторить',
    search: 'Поиск досок по всем пространствам',
  },
})

const search = ref('')
const page = ref(1)
const retry = ref(0)
const loading = ref(true)
const failed = ref(false)
const result = ref<Awaited<ReturnType<CreateBoardPageDeps['searchBoards']>>>({
  boards: [],
  hasNextPage: false,
})

const updateSearch = (value: string) => {
  search.value = value
  page.value = 1
}

watch(
  [search, page, retry],
  ([text, currentPage], previous, onCleanup) => {
    const controller = new AbortController()
    loading.value = true
    failed.value = false
    const load = async () => {
      try {
        const response = await props.searchBoards({
          page: currentPage,
          search: text.trim(),
          signal: controller.signal,
        })
        if (!controller.signal.aborted) {
          result.value = response
        }
      } catch {
        if (!controller.signal.aborted) {
          failed.value = true
        }
      } finally {
        if (!controller.signal.aborted) {
          loading.value = false
        }
      }
    }
    const timer = setTimeout(load, previous.length && text !== previous[0] ? 250 : 0)
    onCleanup(() => {
      clearTimeout(timer)
      controller.abort()
    })
  },
  { immediate: true },
)
</script>

<style scoped>
.copy-sources,
.copy-sources ul,
.source-label {
  display: grid;
  gap: var(--space-1);
  min-width: 0;
}

.copy-sources {
  gap: var(--space-2);
}

.copy-sources p,
.copy-sources ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.copy-sources :deep(.base-button.menu) {
  height: auto;
  padding-block: var(--space-2);
  white-space: normal;
}

.source-label {
  overflow-wrap: anywhere;
  text-align: start;
}

.source-heading {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-2);
}

.source-space {
  color: var(--color-muted);
  font-size: var(--font-size-small);
}

.source-label small {
  color: var(--color-muted);
}
</style>
