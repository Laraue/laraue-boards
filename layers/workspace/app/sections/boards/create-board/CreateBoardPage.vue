<template>
  <AppPage>
    <template #header>
      <PageHeader
        :icon="IconLayoutGridAdd"
        :parents="[
          {
            color: space.color,
            icon: APP_ICONS[space.icon ?? DEFAULT_SPACE_ICON],
            label: space.name,
            to: organizationRoutes.space(spaceKey),
          },
        ]"
        :title="t('createBoard')" />
    </template>
    <section class="create-board-page">
      <form
        class="create-board-form"
        @submit.prevent="create">
        <BaseFieldGroup>
          <BaseField
            id="create-board-name"
            :label="t('name')">
            <BaseInput
              id="create-board-name"
              v-model="form.name"
              required />
          </BaseField>
          <BaseField
            v-slot="{ labelId }"
            :label="t('color')">
            <AppColorPicker
              v-model="form.color"
              :aria-labelledby="labelId" />
          </BaseField>
        </BaseFieldGroup>
        <section
          aria-labelledby="statuses-title"
          class="create-board-statuses">
          <header>
            <div class="statuses-title-row">
              <h2 id="statuses-title">{{ t('statuses') }}</h2>
              <BaseMenu align="end">
                <template #trigger>
                  <BaseIconButton :label="t('manageStatuses')">
                    <IconAdjustmentsHorizontal aria-hidden="true" />
                  </BaseIconButton>
                </template>
                <BaseMenuItem
                  v-if="firstSourcePage ? firstSourcePage.boards.length : sourceStatus === 'error'"
                  aria-haspopup="dialog"
                  @select="copyDialog?.open()">
                  {{ t('copyStatusesFrom') }}
                </BaseMenuItem>
                <BaseMenuItem
                  v-if="!matchesDefaults"
                  @select="form.statuses = draftStatuses(defaultStatuses)">
                  {{ t('restoreDefaults') }}
                </BaseMenuItem>
                <BaseMenuItem
                  v-if="form.statuses.length"
                  @select="form.statuses = []">
                  {{ t('clearStatuses') }}
                </BaseMenuItem>
              </BaseMenu>
            </div>
            <p class="create-board-hint">{{ t('statusesHint') }}</p>
          </header>
          <div
            v-if="form.statuses.length"
            class="status-rows">
            <div
              v-for="(status, index) in form.statuses"
              :key="status.id"
              class="status-row">
              <AppColorPicker
                v-model="status.color"
                compact
                :label="t('statusColor')" />
              <BaseInput
                v-model="status.name"
                :aria-label="t('statusName')"
                required />
              <StatusCategorySelect v-model="status.category" />
              <BaseIconButton
                :label="t('deleteStatus')"
                variant="danger"
                @click="form.statuses.splice(index, 1)">
                <IconTrash />
              </BaseIconButton>
            </div>
          </div>
          <p
            v-else
            class="create-board-hint">
            {{ t('emptyStatuses') }}
          </p>
          <BaseButton
            class="add-status"
            @click="addStatus">
            <IconPlus />
            {{ t('addStatus') }}
          </BaseButton>
        </section>
        <p
          v-if="message"
          class="form-error">
          {{ message }}
        </p>
        <div class="form-actions">
          <BaseButton
            :loading="pending || form.created"
            type="submit"
            variant="primary">
            <IconLayoutGridAdd />
            {{ t('createBoard') }}
          </BaseButton>
        </div>
      </form>
      <BaseDialog
        ref="copyDialog"
        :close-label="t('close')"
        :title="t('copyStatusesFrom')">
        <CopyBoardStatuses
          :search-boards="searchCopySources"
          @copy="copyStatuses" />
      </BaseDialog>
    </section>
  </AppPage>
</template>

<script setup lang="ts">
import {
  IconAdjustmentsHorizontal,
  IconLayoutGridAdd,
  IconPlus,
  IconTrash,
} from '@tabler/icons-vue'
import { computed, reactive, useTemplateRef } from 'vue'

import { useAsyncData } from '#app'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import BaseDialog from '#layers/core/app/ui/components/BaseDialog.vue'
import BaseField from '#layers/core/app/ui/components/BaseField.vue'
import BaseFieldGroup from '#layers/core/app/ui/components/BaseFieldGroup.vue'
import BaseIconButton from '#layers/core/app/ui/components/BaseIconButton.vue'
import BaseInput from '#layers/core/app/ui/components/BaseInput.vue'
import BaseMenu from '#layers/core/app/ui/components/BaseMenu.vue'
import BaseMenuItem from '#layers/core/app/ui/components/BaseMenuItem.vue'
import type {
  BoardStatus,
  CreateBoardPageDeps,
} from '#layers/workspace/app/sections/boards/create-board/CreateBoardPage.deps'
import AppColorPicker from '#layers/workspace/app/shared/components/AppColorPicker.vue'
import AppPage from '#layers/workspace/app/shared/components/AppPage.vue'
import PageHeader from '#layers/workspace/app/shared/components/PageHeader/PageHeader.vue'
import type { StatusCategory } from '#layers/workspace/app/shared/components/StatusCategorySelect/StatusCategorySelect.types'
import StatusCategorySelect from '#layers/workspace/app/shared/components/StatusCategorySelect/StatusCategorySelect.vue'
import { useApiAction } from '#layers/workspace/app/shared/composables/useApiAction'
import { APP_ICONS, DEFAULT_SPACE_ICON } from '#layers/workspace/app/shared/constants/appIcons'
import { DEFAULT_COLOR } from '#layers/workspace/app/shared/constants/colors'
import { STATUS_COLORS } from '#layers/workspace/app/shared/constants/statusColors'
import type { OrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

import CopyBoardStatuses from './components/CopyBoardStatuses.vue'

const props = defineProps<{
  deps: CreateBoardPageDeps
  onCreated: (boardId: string) => Promise<void> | void
  organizationRoutes: OrganizationRoutes
  spaceKey: string
}>()

const { t } = useI18n({
  en: {
    addStatus: 'Add status',
    clearStatuses: 'Clear all statuses',
    close: 'Close',
    color: 'Color',
    copyStatusesFrom: 'Copy from another board',
    createBoard: 'Create board',
    deleteStatus: 'Delete status',
    done: 'Done',
    emptyStatuses: 'Add a status, copy columns, or create the board with the default “New” status.',
    inProgress: 'In Progress',
    manageStatuses: 'Manage statuses',
    name: 'Name',
    restoreDefaults: 'Restore defaults',
    review: 'Review',
    statusColor: 'Status color',
    statuses: 'Statuses',
    statusesHint: 'The board columns, left to right.',
    statusName: 'Status name',
    toDo: 'To Do',
  },
  ru: {
    addStatus: 'Добавить статус',
    clearStatuses: 'Очистить статусы',
    close: 'Закрыть',
    color: 'Цвет',
    copyStatusesFrom: 'Скопировать из другой доски',
    createBoard: 'Создать доску',
    deleteStatus: 'Удалить статус',
    done: 'Готово',
    emptyStatuses:
      'Добавьте статус, скопируйте колонки или создайте доску со статусом «New» по умолчанию.',
    inProgress: 'В работе',
    manageStatuses: 'Управление статусами',
    name: 'Название',
    restoreDefaults: 'Вернуть стандартные статусы',
    review: 'На проверке',
    statusColor: 'Цвет статуса',
    statuses: 'Статусы',
    statusesHint: 'Колонки доски слева направо.',
    statusName: 'Название статуса',
    toDo: 'К выполнению',
  },
})

const space = computed(() => props.deps.getSpace(props.spaceKey))
const { data: firstSourcePage, status: sourceStatus } = await useAsyncData(
  () => `copy-sources:${props.organizationRoutes.newBoard(props.spaceKey)}`,
  (_, { signal }) => props.deps.searchBoards({ page: 1, search: '', signal }),
  { lazy: true },
)

const searchCopySources: CreateBoardPageDeps['searchBoards'] = async (input) => {
  if (input.page !== 1 || input.search) {
    return props.deps.searchBoards(input)
  }
  if (firstSourcePage.value) {
    return firstSourcePage.value
  }

  const result = await props.deps.searchBoards(input)
  if (!input.signal.aborted) {
    firstSourcePage.value = result
  }
  return result
}

const copyDialog = useTemplateRef('copyDialog')
let nextStatusId = 0

const standardStatus = (category: StatusCategory, name: string): BoardStatus => ({
  category,
  color: STATUS_COLORS[category],
  name,
})

const defaultStatuses = [
  standardStatus('Created', t('toDo')),
  standardStatus('InProgress', t('inProgress')),
  standardStatus('Review', t('review')),
  standardStatus('Completed', t('done')),
]

const draftStatuses = (statuses: BoardStatus[]) =>
  statuses.map((status) => ({ ...status, id: ++nextStatusId }))

const form = reactive({
  color: DEFAULT_COLOR,
  // Set once the board exists, until the page leaves for it.
  created: false,
  name: '',
  statuses: draftStatuses(defaultStatuses),
})

const matchesDefaults = computed(
  () =>
    form.statuses.length === defaultStatuses.length &&
    defaultStatuses.every((expected, index) => {
      const current = form.statuses[index]
      return (
        current?.name === expected.name &&
        current.category === expected.category &&
        current.color.toLowerCase() === expected.color.toLowerCase()
      )
    }),
)

const addStatus = () => {
  form.statuses.push({
    ...standardStatus(form.statuses.length ? 'InProgress' : 'Created', ''),
    id: ++nextStatusId,
  })
}

const copyStatuses = (statuses: BoardStatus[]) => {
  form.statuses = draftStatuses(statuses)
  copyDialog.value?.close()
}

const { execute: submit, message, pending } = useApiAction(props.deps.create)

const create = async () => {
  // Enter in a field submits even while the button is busy.
  if (pending.value || form.created) {
    return
  }

  const created = await submit({
    color: form.color,
    name: form.name,
    spaceKey: props.spaceKey,
    statuses: form.statuses.map(({ category, color, name }) => ({ category, color, name })),
  })
  if (created) {
    // Busy until the page leaves: a second submit would create a second board.
    form.created = true
    await props.onCreated(created.value)
  }
}
</script>

<style scoped>
.create-board-page {
  margin-inline: auto;
  max-width: 768px;
  width: 100%;
}

.create-board-form {
  display: grid;
  gap: var(--space-5);
}

.create-board-statuses {
  display: grid;
  gap: var(--space-3);
  min-width: 0;
}

.statuses-title-row {
  align-items: center;
  display: flex;
  gap: var(--space-1);
  justify-content: space-between;
}

.statuses-title-row h2 {
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-medium);
  margin: 0;
}

.create-board-hint {
  color: var(--color-muted);
  font-size: var(--font-size-small);
  margin: 0;
}

.status-rows {
  display: grid;
  gap: var(--space-2);
  grid-template-columns: auto minmax(0, 1fr) auto auto;
}

.status-row {
  align-items: center;
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
}

.add-status {
  justify-self: start;
}
</style>
