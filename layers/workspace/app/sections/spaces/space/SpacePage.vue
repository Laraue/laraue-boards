<template>
  <AppPage>
    <template #header>
      <PageHeader
        :icon="APP_ICONS[data?.icon ?? DEFAULT_SPACE_ICON]"
        :icon-color="data?.color"
        :on-refresh="refresh"
        :title="data?.name ?? t('space')">
        <template
          v-if="data && (data.canCreateBoards || hasAbout || data.canManage)"
          #actions>
          <BaseMenu
            v-if="hasAbout || data.canManage"
            align="end">
            <template #trigger>
              <BaseIconButton :label="t('spaceActions')">
                <IconDots />
              </BaseIconButton>
            </template>
            <BaseMenuItem
              v-if="hasAbout"
              @select="aboutDialog?.open()">
              <IconInfoCircle />
              {{ t('aboutSpace') }}
            </BaseMenuItem>
            <BaseMenuItem
              v-if="data.canManage"
              :to="organizationRoutes.spaceSettings(spaceKey)">
              <IconSettings />
              {{ t('spaceSettings') }}
            </BaseMenuItem>
          </BaseMenu>
          <BaseButton
            v-if="data.canCreateBoards"
            :aria-label="t('createBoard')"
            icon-on-mobile
            :to="organizationRoutes.newBoard(spaceKey)"
            :tooltip="t('createBoard')"
            variant="primary">
            <IconPlus />
            <template #label>{{ t('createBoard') }}</template>
          </BaseButton>
        </template>
      </PageHeader>
    </template>
    <SpaceAbout
      v-if="data && hasAbout"
      ref="aboutDialog"
      :about="data.about"
      :title="t('aboutSpace')" />
    <QueryState
      :data="data"
      :error-title="t('loadError')"
      :loading-text="t('loading')"
      :message="message"
      :on-retry="refresh"
      :pending="pending">
      <template #default>
        <section class="space-page">
          <div class="space-toolbar">
            <NuxtLink
              v-if="backlog"
              class="backlog-link"
              :to="organizationRoutes.backlog(spaceKey)">
              <span class="backlog-name">
                <IconListDetails :style="{ color: backlog.color }" />
                <span class="backlog-title">{{ t('backlog') }}</span>
              </span>
              <span class="backlog-count">{{ tp('issues', backlog.issueCount) }}</span>
              <IconChevronRight class="backlog-chevron" />
            </NuxtLink>

            <div
              v-if="regularBoards.length"
              class="space-group">
              <h2 class="boards-heading">{{ t('boards') }}</h2>
              <BasePopover class="boards-status-help">
                <template #trigger="{ open, toggle }">
                  <BaseIconButton
                    :aria-expanded="open"
                    :label="t('aboutBoardStatus')"
                    @click="toggle">
                    <IconInfoCircle />
                  </BaseIconButton>
                </template>
                <div class="boards-hint">
                  <p>{{ t('automaticStatus') }}</p>
                  <ul>
                    <li>
                      <strong>{{ t('new') }}</strong>
                      — {{ t('statusToDoHint') }}
                    </li>
                    <li>
                      <strong>{{ t('inProgress') }}</strong>
                      — {{ t('statusActiveHint') }}
                    </li>
                    <li>
                      <strong>{{ t('done') }}</strong>
                      — {{ t('statusDoneHint') }}
                    </li>
                  </ul>
                  <p>{{ t('statusChangeHint') }}</p>
                </div>
              </BasePopover>
              <div class="space-group-controls">
                <span class="sort-label">{{ t('sortBy') }}:</span>
                <BaseSelect
                  :aria-label="t('sortBy')"
                  :model-value="state.sort"
                  :options="sortOptions"
                  variant="inline"
                  @update:model-value="changeSort" />
              </div>
            </div>
          </div>

          <div
            v-if="boardGroups.length"
            :aria-label="t('boards')"
            class="board-groups"
            role="group">
            <section
              v-for="group in boardGroups"
              :key="group.status"
              :aria-label="statusLabel(group.status)"
              class="board-group">
              <div class="board-group-header">
                <h2 class="board-group-heading">
                  <button
                    v-if="group.boards.length"
                    :aria-expanded="isExpanded(group.status)"
                    class="group-toggle"
                    type="button"
                    @click="expanded[group.status] = !isExpanded(group.status)">
                    <IconChevronRight
                      aria-hidden="true"
                      class="group-chevron" />
                    <StatusIndicator
                      :category="boardStatusAppearance[group.status].category"
                      :color="boardStatusAppearance[group.status].color" />
                    {{ statusLabel(group.status) }}
                    <span class="muted">{{ group.boards.length }}</span>
                  </button>
                  <span
                    v-else
                    class="group-label">
                    <StatusIndicator
                      :category="boardStatusAppearance[group.status].category"
                      :color="boardStatusAppearance[group.status].color" />
                    {{ statusLabel(group.status) }}
                    <span class="muted">0</span>
                  </span>
                </h2>
                <BaseIconButton
                  v-if="group.canAdd"
                  :label="t('addBoard')"
                  :to="organizationRoutes.newBoard(spaceKey)">
                  <IconPlus />
                </BaseIconButton>
              </div>
              <div
                v-if="group.boards.length && isExpanded(group.status)"
                class="board-cards">
                <NuxtLink
                  v-for="board in group.boards"
                  :key="board.id"
                  class="board-card"
                  :draggable="false"
                  :to="organizationRoutes.board(spaceKey, board.id)">
                  <span class="board-card-header">
                    <span class="board-card-icon">
                      <BoardIcon
                        aria-hidden="true"
                        :style="{ color: board.color }" />
                    </span>
                    <span class="board-card-name">{{ board.name }}</span>
                    <IconChevronRight
                      aria-hidden="true"
                      class="board-card-chevron" />
                  </span>
                  <span class="board-card-progress">
                    <span
                      aria-hidden="true"
                      class="meter">
                      <span
                        v-for="status in board.statuses"
                        :key="status.name"
                        :style="{ background: status.color, flex: status.count || 0 }" />
                    </span>
                    <span class="board-card-count">{{ tp('issues', board.issueCount) }}</span>
                  </span>
                </NuxtLink>
              </div>
            </section>
          </div>
          <BaseEmptyState
            v-if="!regularBoards.length"
            :hint="t('emptyHint')"
            :title="t('emptyTitle')" />
        </section>
      </template>
    </QueryState>
  </AppPage>
</template>

<script setup lang="ts">
import {
  IconChevronRight,
  IconDots,
  IconInfoCircle,
  IconListDetails,
  IconPlus,
  IconSettings,
} from '@tabler/icons-vue'
import { computed, reactive, useTemplateRef } from 'vue'

import { NuxtLink } from '#components'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import BaseEmptyState from '#layers/core/app/ui/components/BaseEmptyState.vue'
import BaseIconButton from '#layers/core/app/ui/components/BaseIconButton.vue'
import BaseMenu from '#layers/core/app/ui/components/BaseMenu.vue'
import BaseMenuItem from '#layers/core/app/ui/components/BaseMenuItem.vue'
import BasePopover from '#layers/core/app/ui/components/BasePopover.vue'
import BaseSelect from '#layers/core/app/ui/components/BaseSelect.vue'
import SpaceAbout from '#layers/workspace/app/sections/spaces/space/components/SpaceAbout/SpaceAbout.vue'
import type {
  SpaceBoardStatus,
  SpaceBoardSummary,
  SpacePageDeps,
} from '#layers/workspace/app/sections/spaces/space/SpacePage.deps'
import AppPage from '#layers/workspace/app/shared/components/AppPage.vue'
import PageHeader from '#layers/workspace/app/shared/components/PageHeader/PageHeader.vue'
import QueryState from '#layers/workspace/app/shared/components/QueryState.vue'
import StatusIndicator from '#layers/workspace/app/shared/components/StatusIndicator.vue'
import { useApiQuery } from '#layers/workspace/app/shared/composables/useApiQuery'
import { APP_ICONS, DEFAULT_SPACE_ICON } from '#layers/workspace/app/shared/constants/appIcons'
import { boardStatusAppearance } from '#layers/workspace/app/shared/constants/boardStatus'
import { BoardIcon } from '#layers/workspace/app/shared/constants/icons'
import type { OrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

const props = defineProps<{
  deps: SpacePageDeps
  organizationRoutes: OrganizationRoutes
  spaceKey: string
}>()

const { t, tp } = useI18n({
  en: {
    aboutBoardStatus: 'How board statuses work',
    aboutSpace: 'About this space',
    addBoard: 'Add board',
    automaticStatus: 'A board’s status is calculated automatically from its issues:',
    backlog: 'Backlog',
    boards: 'Boards',
    createBoard: 'Create board',
    done: 'Done',
    emptyHint:
      "A board shows this space's issues as columns — one column per status, so work moves from To do to Done by dragging it. Create the first one with Create board.",
    emptyTitle: 'No boards yet',
    inProgress: 'In progress',
    issues: 'issue | issues',
    loadError: 'Could not load space',
    loading: 'Loading space…',
    name: 'Name',
    new: 'To do',
    newest: 'Newest first',
    oldest: 'Oldest first',
    settings: 'Settings',
    sortBy: 'Sort by',
    space: 'Space',
    spaceActions: 'Space actions',
    spaceSettings: 'Space settings',
    statusActiveHint: 'a mix of issue statuses, or work has started.',
    statusChangeHint: 'To change a board’s status, update the issues inside it.',
    statusDoneHint: 'all issues are completed.',
    statusToDoHint: 'all issues are still to do.',
  },
  ru: {
    aboutBoardStatus: 'Как определяются статусы',
    aboutSpace: 'Об этом пространстве',
    addBoard: 'Добавить доску',
    automaticStatus: 'Статус доски рассчитывается автоматически по её задачам:',
    backlog: 'Бэклог',
    boards: 'Доски',
    createBoard: 'Создать доску',
    done: 'Готово',
    emptyHint:
      'Доска показывает задачи пространства в виде колонок. Перемещайте задачи перетаскиванием от «К выполнению» до «Готово». Создайте первую кнопкой «Создать доску».',
    emptyTitle: 'Досок пока нет',
    inProgress: 'В работе',
    issues: 'задача | задачи | задач',
    loadError: 'Не удалось загрузить пространство',
    loading: 'Загрузка пространства…',
    name: 'По названию',
    new: 'К выполнению',
    newest: 'Сначала новые',
    oldest: 'Сначала старые',
    settings: 'Настройки',
    sortBy: 'Сортировка',
    space: 'Пространство',
    spaceActions: 'Действия с пространством',
    spaceSettings: 'Настройки пространства',
    statusActiveHint: 'задачи в разных статусах или работа уже началась.',
    statusChangeHint: 'Чтобы изменить статус доски, меняйте статусы задач внутри неё.',
    statusDoneHint: 'все задачи завершены.',
    statusToDoHint: 'все задачи ещё предстоит выполнить.',
  },
})

const { data, message, pending, refresh } = await useApiQuery(
  () => `space:${props.spaceKey}`,
  (signal) => props.deps.view({ signal, spaceKey: props.spaceKey }),
)

const aboutDialog = useTemplateRef('aboutDialog')
const hasAbout = computed(() => !!(data.value?.about.description || data.value?.about.links.length))

const boards = computed(() => data.value?.boards ?? [])

const backlog = computed(() => boards.value.find((board) => board.kind === 'backlog'))

const regularBoards = computed(() => boards.value.filter((board) => board.kind === 'board'))

const boardSorts = ['newest', 'oldest', 'name'] as const
type BoardSort = (typeof boardSorts)[number]

const state = reactive<{ sort: BoardSort }>({ sort: 'newest' })

const sortOptions = computed(() => boardSorts.map((sort) => ({ label: t(sort), value: sort })))

const changeSort = (value: string): void => {
  state.sort = boardSorts.find((sort) => sort === value) ?? 'newest'
}

const compareBoards: Record<BoardSort, (a: SpaceBoardSummary, b: SpaceBoardSummary) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
}

const sortedBoards = computed(() => regularBoards.value.toSorted(compareBoards[state.sort]))

const boardStatuses: SpaceBoardStatus[] = ['Active', 'New', 'Done']
const boardGroups = computed(() =>
  boardStatuses
    .map((status) => ({
      boards: sortedBoards.value.filter((board) => board.status === status),
      canAdd: status === 'New' && data.value?.canCreateBoards,
      status,
    }))
    .filter((group) => group.boards.length || group.canAdd),
)

const expanded = reactive<Partial<Record<SpaceBoardStatus, boolean>>>({})
const onlyDoneBoards = computed(() => regularBoards.value.every((board) => board.status === 'Done'))
const isExpanded = (status: SpaceBoardStatus) =>
  expanded[status] ?? (status !== 'Done' || onlyDoneBoards.value)

const statusLabel = (status: SpaceBoardStatus) =>
  ({ Active: t('inProgress'), Done: t('done'), New: t('new') })[status]
</script>

<style scoped>
.space-page {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.space-toolbar {
  display: grid;
  gap: var(--space-2);
  grid-template-columns: minmax(0, 1fr);
  margin-bottom: var(--space-2);
}

.space-toolbar:has(> .backlog-link:only-child) {
  border-bottom: 1px solid var(--color-divider);
  padding-bottom: var(--space-2);
}

.backlog-link + .space-group {
  border-top: 1px solid var(--color-divider);
  padding-top: var(--space-2);
}

.backlog-link {
  align-items: center;
  border-radius: var(--radius-control);
  color: var(--color-text);
  display: flex;
  gap: var(--space-2);
  min-height: var(--control-height);
  padding: 0 var(--space-2);
  text-decoration: none;
}

.backlog-link:hover {
  background: var(--color-row-hover);
}

.backlog-link:focus-visible {
  box-shadow: var(--shadow-focus);
  outline: none;
}

.backlog-name {
  align-items: center;
  display: flex;
  gap: var(--space-2);
  min-width: 0;
}

.backlog-name > svg {
  flex: none;
  height: var(--icon-size);
  width: var(--icon-size);
}

.backlog-title {
  font-weight: var(--font-weight-medium);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The board's statuses as one bar, each its share of the issues. */
.meter {
  background: var(--color-soft);
  border-radius: var(--radius-full);
  display: flex;
  flex: none;
  gap: 2px;
  height: 0.25rem;
  overflow: hidden;
  width: 100%;
}

.backlog-count {
  color: var(--color-muted);
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
}

.backlog-chevron {
  color: var(--color-muted);
  height: var(--icon-size);
  width: var(--icon-size);
}

.space-group {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  padding-inline-start: var(--space-2);
}

.boards-heading {
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-medium);
  margin: 0;
}

.space-group-controls {
  align-items: center;
  display: flex;
  gap: var(--space-1);
  margin-inline-start: auto;
}

.boards-status-help {
  --base-popover-width: 20rem;
}

.boards-hint {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-3);
}

.boards-hint p,
.boards-hint ul {
  margin: 0;
}

.boards-hint ul {
  display: grid;
  gap: var(--space-2);
  padding-left: var(--space-4);
}

.board-groups {
  display: grid;
  gap: var(--space-2);
}

.board-cards {
  display: grid;
  gap: var(--space-2);
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
}

.group-label,
.group-toggle {
  align-items: center;
  display: flex;
  gap: var(--space-2);
  min-height: var(--control-height);
  padding: 0 var(--space-2);
}

.group-toggle {
  background: transparent;
  border: 0;
  border-radius: var(--radius-control);
  color: inherit;
  cursor: pointer;
  font: inherit;
  width: 100%;
}

.group-toggle:hover {
  background: var(--color-row-hover);
}

.group-toggle:focus-visible {
  box-shadow: var(--shadow-focus);
  outline: none;
}

.group-chevron {
  height: var(--icon-size);
  width: var(--icon-size);
}

.group-toggle[aria-expanded='true'] .group-chevron {
  transform: rotate(90deg);
}

.board-group {
  align-content: start;
  background: var(--color-feed);
  border-radius: var(--radius-popover);
  display: grid;
  gap: var(--space-2);
  min-height: 0;
  min-width: 0;
  padding: var(--space-2);
}

.board-group-header {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.board-group-heading {
  flex: 1;
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-medium);
  margin: 0;
}

.board-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border-surface);
  border-radius: var(--radius-control);
  color: var(--color-text);
  cursor: pointer;
  display: grid;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-3);
  text-decoration: none;
}

.board-card:hover {
  border-color: var(--color-border-hover);
}

.board-card:focus-visible {
  border-color: var(--color-focus);
  box-shadow: var(--shadow-focus);
  outline: none;
}

.board-card-header {
  align-items: center;
  display: grid;
  gap: var(--space-2);
  grid-template-columns: auto minmax(0, 1fr) auto;
}

.board-card-icon {
  align-items: center;
  display: flex;
  height: var(--icon-size);
  justify-content: center;
  width: var(--icon-size);
}

.board-card-icon > svg {
  height: var(--icon-size);
  width: var(--icon-size);
}

.board-card-name {
  font-weight: var(--font-weight-medium);
  line-height: var(--line-height-body);
  min-width: 0;
  overflow-wrap: anywhere;
}

.board-card-chevron {
  color: var(--color-muted);
  height: 0.75rem;
  width: 0.75rem;
}

.board-card-progress {
  align-items: center;
  display: grid;
  gap: var(--space-2);
  grid-template-columns: minmax(0, 1fr) auto;
}

.board-card-count {
  color: var(--color-muted);
  font-size: var(--font-size-small);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

@media (min-width: 768px) {
  .backlog-link {
    justify-self: start;
  }
}

@media (max-width: 767px) {
  .backlog-count {
    margin-inline-start: auto;
  }

  .sort-label {
    display: none;
  }
}
</style>
