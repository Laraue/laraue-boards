<template>
  <AppPage>
    <template #header>
      <PageHeader
        :on-refresh="refreshPage"
        :title="t('allIssues')">
        <template
          v-if="data && !waitingForAccess"
          #tools>
          <PageHeaderSearch
            :label="t('searchIssues')"
            :model-value="request.search"
            @update:model-value="updateSearch" />
          <IssueFilters
            :assignee-select="deps.issueList.quickEdit?.assigneeSelect"
            :attributes="data.attributes"
            :epic-statuses="epicStatusOptions"
            :loading="filtering"
            :model-value="filterValue"
            :spaces="data.spaces"
            :status-categories="statusCategoryOptions"
            @update:model-value="
              updateFilters({
                assigneeIds: $event.assigneeIds ?? [],
                attributes: $event.attributes,
                epicStatuses: $event.epicStatuses ?? [],
                spaceIds: $event.spaceIds ?? [],
                statusCategories: $event.statusCategories ?? [],
              })
            " />
        </template>
        <template
          v-if="data && !waitingForAccess"
          #actions>
          <BaseButton
            v-if="data.spaces.length"
            :aria-label="t('createIssue')"
            icon-on-mobile
            :to="organizationRoutes.newIssue()"
            :tooltip="t('createIssue')"
            variant="primary">
            <IconPlus />
            <template #label>{{ t('createIssue') }}</template>
          </BaseButton>
        </template>
      </PageHeader>
    </template>
    <WaitingForAccess
      v-if="waitingForAccess"
      v-bind="waitingForAccess" />
    <QueryState
      v-else
      :data="data"
      :error-title="t('loadError')"
      :loading-text="t('loading')"
      :message="message"
      :on-retry="refresh"
      :pending="pending">
      <template #default>
        <section
          ref="pageElement"
          class="issues-page">
          <p
            v-if="searchMessage"
            class="form-error">
            {{ searchMessage }}
          </p>
          <IssueList
            :deps="deps.issueList"
            :empty-hint="t('emptyHint')"
            :empty-text="t('emptyTitle')"
            :filtering="filtering"
            :has-next-page="hasNextPage"
            :issues="issues"
            :on-moved="searchIssues"
            :on-update-page="updatePage"
            :organization-routes="organizationRoutes"
            :page="request.page" />
        </section>
      </template>
    </QueryState>
  </AppPage>
</template>

<script setup lang="ts">
import { IconPlus } from '@tabler/icons-vue'
import { debounce } from 'es-toolkit'
import { computed, onScopeDispose, reactive, useTemplateRef, watch } from 'vue'
import type { LocationQuery, LocationQueryRaw } from 'vue-router'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import WaitingForAccess from '#layers/workspace/app/sections/issues/issues/components/WaitingForAccess.vue'
import type { IssuesPageDeps } from '#layers/workspace/app/sections/issues/issues/IssuesPage.deps'
import {
  activeStatusCategories,
  issueBoardStatuses,
  issueStatusCategories,
  type IssueBoardStatus,
} from '#layers/workspace/app/sections/issues/issues/IssuesPage.deps'
import AppPage from '#layers/workspace/app/shared/components/AppPage.vue'
import type { IssueFiltersValue } from '#layers/workspace/app/shared/components/IssueFilters/IssueFilters.types'
import {
  getIssueAttributeFilterInput,
  normalizeIssueAttributeFilters,
  readIssueAttributeQuery,
  readIssueAssigneeQuery,
  readIssueSpaceQuery,
  withIssueAttributeFilters,
} from '#layers/workspace/app/shared/components/IssueFilters/IssueFilters.utils'
import IssueFilters from '#layers/workspace/app/shared/components/IssueFilters/IssueFilters.vue'
import IssueList from '#layers/workspace/app/shared/components/IssueList/IssueList.vue'
import PageHeader from '#layers/workspace/app/shared/components/PageHeader/PageHeader.vue'
import PageHeaderSearch from '#layers/workspace/app/shared/components/PageHeaderSearch.vue'
import QueryState from '#layers/workspace/app/shared/components/QueryState.vue'
import type { StatusCategory } from '#layers/workspace/app/shared/components/StatusCategorySelect/StatusCategorySelect.types'
import { useApiQuery } from '#layers/workspace/app/shared/composables/useApiQuery'
import type { OrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

const props = defineProps<{
  deps: IssuesPageDeps
  onUpdateQuery: (query: LocationQueryRaw) => Promise<void> | void
  organizationKey: string
  organizationRoutes: OrganizationRoutes
  routeQuery: LocationQuery
  // Set while the member sees no space and can't create one: they joined and wait for access.
  waitingForAccess?: {
    checking: boolean
    onCheckAgain: () => Promise<void> | void
    organizationName: string
  }
}>()

const { t } = useI18n({
  en: {
    allIssues: 'All issues',
    completed: 'Done',
    created: 'Not started',
    createIssue: 'Create issue',
    done: 'Done',
    emptyHint:
      'An issue is one piece of work — a task, a bug, an idea. It lives in a space, sits in a board column that shows its status, and can be assigned to someone. Add the first one with Create issue, or forward a message to @msgboard_bot in Telegram.',
    emptyTitle: 'No issues yet',
    inProgress: 'In progress',
    loadError: 'Could not load issues',
    loading: 'Loading issues…',
    new: 'New',
    review: 'In review',
    searchIssues: 'Search issues',
  },
  ru: {
    allIssues: 'Все задачи',
    completed: 'Готово',
    created: 'Не начато',
    createIssue: 'Создать задачу',
    done: 'Готово',
    emptyHint:
      'Задача — это отдельная работа: задача, ошибка или идея. Она находится в пространстве и колонке доски со своим статусом, а также может быть назначена исполнителю. Добавьте первую кнопкой «Создать задачу» или перешлите сообщение боту @msgboard_bot в Telegram.',
    emptyTitle: 'Задач пока нет',
    inProgress: 'В работе',
    loadError: 'Не удалось загрузить задачи',
    loading: 'Загрузка задач…',
    new: 'Новая',
    review: 'На проверке',
    searchIssues: 'Поиск задач',
  },
})

const pageElement = useTemplateRef('pageElement')
const epicStatusOptions: Array<{ label: string; value: IssueBoardStatus }> = [
  { label: t('new'), value: 'New' },
  { label: t('inProgress'), value: 'Active' },
  { label: t('done'), value: 'Done' },
]

const statusCategoryOptions: Array<{ label: string; value: StatusCategory }> = [
  { label: t('created'), value: 'Created' },
  { label: t('inProgress'), value: 'InProgress' },
  { label: t('review'), value: 'Review' },
  { label: t('completed'), value: 'Completed' },
]

// No status in the URL means the default (active issues); "any" means no status filter.
const ANY_STATUS = 'any'
const readStatusQuery = (value: LocationQuery[string] | undefined): StatusCategory[] => {
  if (value === undefined) {
    return activeStatusCategories
  }
  const values = [value].flat()
  return issueStatusCategories.filter((category) => values.includes(category))
}
const isDefaultStatusSelection = (categories: StatusCategory[]) =>
  categories.length === activeStatusCategories.length &&
  activeStatusCategories.every((category) => categories.includes(category))

const request = computed(() => ({
  assigneeIds: readIssueAssigneeQuery(props.routeQuery.assignee),
  attributeQuery: readIssueAttributeQuery(props.routeQuery),
  epicStatuses: issueBoardStatuses.filter((status) =>
    [props.routeQuery.epicStatus].flat().includes(status),
  ),
  page: Math.max(1, Number(props.routeQuery.page) || 1),
  search: typeof props.routeQuery.search === 'string' ? props.routeQuery.search : '',
  spaceIds: readIssueSpaceQuery(props.routeQuery.space),
  statusCategories: readStatusQuery(props.routeQuery.status),
}))

const { data, message, pending, refresh } = await useApiQuery(
  () => `issues:${props.organizationKey}`,
  (signal) => props.deps.view({ ...request.value, signal }),
)

const attributes = computed(() => data.value?.attributes ?? [])
const attributeFilters = computed(() =>
  normalizeIssueAttributeFilters(request.value.attributeQuery, attributes.value),
)
const filterValue = computed<IssueFiltersValue>(() => ({
  assigneeIds: request.value.assigneeIds,
  attributes: attributeFilters.value,
  epicStatuses: request.value.epicStatuses,
  spaceIds: request.value.spaceIds,
  statusCategories: request.value.statusCategories,
}))

const {
  clear: clearSearch,
  data: searchResult,
  execute: runSearch,
  message: searchMessage,
  pending: searching,
} = await useApiQuery(
  () => `issues-search:${props.organizationKey}`,
  () =>
    props.deps.searchIssues({
      assigneeIds: request.value.assigneeIds,
      epicStatuses: request.value.epicStatuses,
      filters: getIssueAttributeFilterInput(attributeFilters.value, attributes.value),
      page: request.value.page,
      search: request.value.search,
      spaceIds: request.value.spaceIds,
      statusCategories: request.value.statusCategories,
    }),
  { immediate: false },
)

const issues = computed(() => searchResult.value?.issues ?? data.value?.issues ?? [])
const hasNextPage = computed(
  () => searchResult.value?.hasNextPage ?? data.value?.hasNextPage ?? false,
)

const state = reactive({ scheduled: false })

const filtering = computed(() => state.scheduled || searching.value)

// The search results replace the first load's issues once they exist, so they reload too.

const searchIssues = async () => {
  scheduleSearch.cancel()
  state.scheduled = false
  if (data.value === undefined) {
    return
  }
  await runSearch()
}

const scheduleSearch = debounce(searchIssues, 300)

const updateFilters = (value: Required<IssueFiltersValue>) => {
  const nextQuery = withIssueAttributeFilters(props.routeQuery, value.attributes, attributes.value)
  if (value.assigneeIds.length) {
    nextQuery.assignee = value.assigneeIds
  } else {
    delete nextQuery.assignee
  }
  if (value.spaceIds.length) {
    nextQuery.space = value.spaceIds
  } else {
    delete nextQuery.space
  }
  if (value.epicStatuses.length) {
    nextQuery.epicStatus = value.epicStatuses
  } else {
    delete nextQuery.epicStatus
  }
  if (isDefaultStatusSelection(value.statusCategories)) {
    delete nextQuery.status
  } else {
    nextQuery.status = value.statusCategories.length ? value.statusCategories : ANY_STATUS
  }
  void props.onUpdateQuery(nextQuery)
}

const updatePage = async (value: number) => {
  const nextQuery: LocationQueryRaw = { ...props.routeQuery }
  if (value > 1) {
    nextQuery.page = String(value)
  } else {
    delete nextQuery.page
  }
  await props.onUpdateQuery(nextQuery)
  pageElement.value?.closest('main')?.scrollTo({ top: 0 })
}

const updateSearch = (value: string) => {
  const nextQuery: LocationQueryRaw = { ...props.routeQuery }
  delete nextQuery.page
  if (value) {
    nextQuery.search = value
  } else {
    delete nextQuery.search
  }
  void props.onUpdateQuery(nextQuery)
}

watch(request, () => {
  state.scheduled = true
  scheduleSearch()
})

watch(
  () => props.organizationKey,
  () => {
    scheduleSearch.cancel()
    state.scheduled = false
    clearSearch()
  },
)

onScopeDispose(() => {
  scheduleSearch.cancel()
})

const refreshPage = () => Promise.all([refresh(), searchResult.value ? runSearch() : undefined])
</script>
