<!-- The last window of the organization setup (BRD-293): finish empty, or with example issues. The example
     issues in the backlog are the default, which needs the fewest fields; the card says what Finish adds, and
     the space, a board instead of the backlog and the issues are behind "Customize" (BRD-392). The window
     widens for them. -->
<template>
  <BaseDialog
    ref="dialog"
    :close-label="t('close')"
    :description="t('description')"
    :size="state.addDemo && state.customize ? 'wide' : 'default'"
    :title="t('title')"
    @submit="submit">
    <div
      v-if="spaces.length"
      class="setup-demo">
      <div
        :aria-label="t('demoData')"
        class="setup-choices"
        role="group">
        <button
          v-for="choice in choices"
          :key="String(choice.addDemo)"
          :aria-pressed="state.addDemo === choice.addDemo"
          class="setup-choice"
          :disabled="pending"
          type="button"
          @click="state.addDemo = choice.addDemo">
          <component
            :is="choice.icon"
            aria-hidden="true"
            class="setup-choice-icon" />
          <span class="setup-choice-title">{{ choice.title }}</span>
          <span class="setup-choice-text">{{ choice.text }}</span>
        </button>
      </div>

      <template v-if="state.addDemo">
        <BaseButton
          :aria-expanded="state.customize"
          class="setup-customize"
          :disabled="pending"
          size="small"
          variant="ghost"
          @click="state.customize = !state.customize">
          <IconChevronDown class="setup-customize-chevron" />
          {{ t('customize') }}
        </BaseButton>

        <template v-if="state.customize">
          <BaseFieldGroup>
            <!-- Sign-up creates one space, named in the previous window: a choice only with more. -->
            <BaseField
              v-if="spaces.length > 1"
              id="setup-demo-space"
              :label="t('space')">
              <BaseSelect
                id="setup-demo-space"
                v-model="state.spaceKey"
                :disabled="pending"
                :options="spaces.map((space) => ({ label: space.name, value: space.key }))" />
            </BaseField>
            <BaseField
              :hint="t('targetHint')"
              :label="t('target')">
              <template #default="{ labelId, describedby }">
                <div
                  :aria-describedby="describedby"
                  :aria-labelledby="labelId"
                  class="base-tabs-list"
                  role="group">
                  <button
                    v-for="target in targets"
                    :key="target"
                    :aria-pressed="state.target === target"
                    class="base-tabs-tab"
                    :disabled="pending"
                    type="button"
                    @click="state.target = target">
                    {{ t(target) }}
                  </button>
                </div>
              </template>
            </BaseField>
            <BaseField
              v-if="state.target === 'board'"
              id="setup-board-name"
              :label="t('boardName')">
              <BaseInput
                id="setup-board-name"
                v-model="state.boardName"
                :disabled="pending"
                maxlength="128"
                required />
            </BaseField>
          </BaseFieldGroup>

          <fieldset
            v-if="state.target === 'board'"
            aria-describedby="setup-statuses-hint"
            class="setup-list">
            <legend>{{ t('statuses') }}</legend>
            <p
              id="setup-statuses-hint"
              class="setup-hint">
              {{ t('statusesHint') }}
            </p>
            <div
              v-for="(status, index) in state.statuses"
              :key="status.id"
              class="setup-row">
              <BaseInput
                v-model="status.name"
                :aria-label="t('statusName')"
                :disabled="pending"
                maxlength="128"
                required />
              <StatusCategorySelect
                v-model="status.category"
                :disabled="pending" />
              <BaseIconButton
                :disabled="pending || state.statuses.length === 1"
                :label="t('deleteStatus')"
                variant="danger"
                @click="state.statuses.splice(index, 1)">
                <IconTrash />
              </BaseIconButton>
            </div>
            <BaseButton
              class="setup-add"
              :disabled="pending"
              @click="addStatus">
              <IconPlus />
              {{ t('addStatus') }}
            </BaseButton>
          </fieldset>

          <fieldset
            aria-describedby="setup-issues-hint"
            class="setup-list">
            <legend>{{ t('issues') }}</legend>
            <p
              id="setup-issues-hint"
              class="setup-hint">
              {{ t('issuesHint') }}
            </p>
            <div
              v-for="(issue, index) in state.issues"
              :key="issue.id"
              :class="[
                'setup-row',
                'setup-row-issue',
                { 'setup-row-backlog': state.target === 'backlog' },
              ]">
              <BaseInput
                v-model="issue.title"
                :aria-label="t('issueTitle')"
                :disabled="pending"
                maxlength="256"
                required />
              <BaseSelect
                v-if="state.target === 'board'"
                :aria-label="t('issueStatus')"
                :disabled="pending"
                :model-value="String(statusIndexOf(issue))"
                :options="statusOptions"
                @update:model-value="(value: string) => setIssueStatus(issue, Number(value))" />
              <BaseIconButton
                :disabled="pending"
                :label="t('deleteIssue')"
                variant="danger"
                @click="state.issues.splice(index, 1)">
                <IconTrash />
              </BaseIconButton>
            </div>
          </fieldset>
        </template>
      </template>
    </div>

    <p
      v-else
      class="muted">
      {{ t('noSpaces') }}
    </p>

    <p
      v-if="message"
      class="form-error">
      {{ message }}
    </p>

    <template #actions>
      <BaseButton
        :disabled="state.addDemo && state.issues.length === 0"
        :loading="pending"
        type="submit"
        variant="primary">
        <IconCheck />
        {{ t('finish') }}
      </BaseButton>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import {
  IconCheck,
  IconChevronDown,
  IconLayoutKanban,
  IconPlus,
  IconSquare,
  IconTrash,
} from '@tabler/icons-vue'
import { computed, onMounted, reactive, useTemplateRef, watch } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import BaseDialog from '#layers/core/app/ui/components/BaseDialog.vue'
import BaseField from '#layers/core/app/ui/components/BaseField.vue'
import BaseFieldGroup from '#layers/core/app/ui/components/BaseFieldGroup.vue'
import BaseIconButton from '#layers/core/app/ui/components/BaseIconButton.vue'
import BaseInput from '#layers/core/app/ui/components/BaseInput.vue'
import BaseSelect from '#layers/core/app/ui/components/BaseSelect.vue'
import type { StatusCategory } from '#layers/workspace/app/shared/components/StatusCategorySelect/StatusCategorySelect.types'
import StatusCategorySelect from '#layers/workspace/app/shared/components/StatusCategorySelect/StatusCategorySelect.vue'
import { useApiAction } from '#layers/workspace/app/shared/composables/useApiAction'

import type { DemoDataTarget, SetupDemoDataDialogDeps } from './SetupDemoDataDialog.deps'

type DraftStatus = { category: StatusCategory; id: number; name: string }
// An issue points at its status by the draft's id, so it survives deleting another status.
type DraftIssue = { id: number; statusId: number; title: string }

const props = defineProps<{
  // The space the demo issues go to unless another is picked.
  defaultSpaceKey: string
  deps: SetupDemoDataDialogDeps
  onCompleted: () => Promise<void> | void
  spaces: Array<{ key: string; name: string }>
}>()

const { t } = useI18n({
  en: {
    addStatus: 'Add status',
    backlog: 'Backlog',
    board: 'New board',
    boardName: 'Board name',
    close: 'Close',
    customize: 'Customize',
    defaultBoardName: 'Getting started',
    deleteIssue: 'Delete issue',
    deleteStatus: 'Delete status',
    demoData: 'How to start',
    description: 'Last step: start empty, or add example issues to see how Boards works.',
    done: 'Done',
    empty: 'Start empty',
    emptyText: 'Create your own boards and issues from scratch.',
    example: 'Add example issues',
    exampleBacklogText:
      '{count} issues in the backlog of {space}, each showing one thing Boards can do.',
    exampleBoardText:
      'A “{board}” board with the columns {statuses} and {count} issues, each showing one thing Boards can do.',
    finish: 'Finish',
    inProgress: 'In Progress',
    issue1: 'Open this issue to see its comments and history',
    issue2Backlog: 'Create a board, then move issues onto it from the backlog',
    issue2Board: 'Drag an issue to another column to change its status',
    issue3: 'Forward a message to @msgboard_bot to save it as an issue',
    issue4: 'Assign an issue to a teammate',
    issue5: 'Create your first space for a real project',
    issues: 'Issues',
    issuesHint: 'You can edit or delete them later, like any other issue.',
    issueStatus: 'Issue status',
    issueTitle: 'Issue title',
    noSpaces: 'The organization has no spaces to add demo data to.',
    review: 'Review',
    space: 'Space',
    statuses: 'Statuses',
    statusesHint:
      'The board’s columns, left to right. The category tells Boards whether a status means not started, in progress, in review or done.',
    statusName: 'Status name',
    target: 'Add issues to',
    targetHint:
      'A board shows issues in columns by status. The backlog is the space’s list of issues not on a board.',
    title: 'Almost done',
    toDo: 'To Do',
  },
  ru: {
    addStatus: 'Добавить статус',
    backlog: 'Бэклог',
    board: 'Новая доска',
    boardName: 'Название доски',
    close: 'Закрыть',
    customize: 'Настроить',
    defaultBoardName: 'Знакомство',
    deleteIssue: 'Удалить задачу',
    deleteStatus: 'Удалить статус',
    demoData: 'С чего начать',
    description:
      'Последний шаг: начните с нуля или добавьте примеры задач, чтобы посмотреть, как работает Boards.',
    done: 'Готово',
    empty: 'Начать с нуля',
    emptyText: 'Доски и задачи вы создадите сами.',
    example: 'Добавить примеры задач',
    exampleBacklogText:
      'Задачи в бэклоге пространства {space}: {count}. Каждая показывает одну возможность Boards.',
    exampleBoardText:
      'Доска «{board}» с колонками {statuses} и задачами: {count}. Каждая показывает одну возможность Boards.',
    finish: 'Завершить',
    inProgress: 'В работе',
    issue1: 'Откройте эту задачу: в ней комментарии и история',
    issue2Backlog: 'Создайте доску и перенесите на неё задачи из бэклога',
    issue2Board: 'Перетащите задачу в другую колонку, чтобы сменить статус',
    issue3: 'Перешлите сообщение боту @msgboard_bot, и оно станет задачей',
    issue4: 'Назначьте задачу коллеге',
    issue5: 'Создайте первое пространство для настоящего проекта',
    issues: 'Задачи',
    issuesHint: 'Их можно изменить или удалить потом, как любые другие задачи.',
    issueStatus: 'Статус задачи',
    issueTitle: 'Название задачи',
    noSpaces: 'В организации нет пространств, куда можно добавить пример.',
    review: 'На проверке',
    space: 'Пространство',
    statuses: 'Статусы',
    statusesHint:
      'Колонки доски слева направо. Категория говорит Boards, что значит статус: не начато, в работе, на проверке или готово.',
    statusName: 'Название статуса',
    target: 'Куда добавить задачи',
    targetHint:
      'Доска показывает задачи в колонках по статусам. Бэклог — список задач пространства вне досок.',
    title: 'Почти готово',
    toDo: 'К выполнению',
  },
})

const targets: DemoDataTarget[] = ['backlog', 'board']

const dialog = useTemplateRef('dialog')

let nextId = 0
const draftStatus = (name: string, category: StatusCategory): DraftStatus => ({
  category,
  id: ++nextId,
  name,
})

const initialStatuses = [
  draftStatus(t('toDo'), 'Created'),
  draftStatus(t('inProgress'), 'InProgress'),
  draftStatus(t('review'), 'Review'),
  draftStatus(t('done'), 'Completed'),
]

const draftIssue = (title: string, status: DraftStatus): DraftIssue => ({
  id: ++nextId,
  statusId: status.id,
  title,
})

const [toDo, inProgress, review, done] = initialStatuses as [
  DraftStatus,
  DraftStatus,
  DraftStatus,
  DraftStatus,
]

// The second issue teaches what the target offers: columns on a board, moving onto a board from the backlog.
const secondIssueTitles: Record<DemoDataTarget, string> = {
  backlog: t('issue2Backlog'),
  board: t('issue2Board'),
}
const secondIssue = draftIssue(secondIssueTitles.backlog, inProgress)

const state = reactive({
  addDemo: true,
  boardName: t('defaultBoardName'),
  customize: false,
  issues: [
    draftIssue(t('issue1'), toDo),
    secondIssue,
    draftIssue(t('issue3'), toDo),
    draftIssue(t('issue4'), review),
    draftIssue(t('issue5'), done),
  ],
  spaceKey: props.defaultSpaceKey || props.spaces[0]?.key || '',
  statuses: initialStatuses,
  target: 'backlog' as DemoDataTarget,
})

// The example card says what Finish adds, so it follows the customized board, statuses and issues.
const exampleText = computed(() =>
  state.target === 'board'
    ? t('exampleBoardText', {
        board: state.boardName.trim(),
        count: state.issues.length,
        statuses: state.statuses.map((status) => status.name.trim()).join(' → '),
      })
    : t('exampleBacklogText', {
        count: state.issues.length,
        space: props.spaces.find((space) => space.key === state.spaceKey)?.name ?? '',
      }),
)

const choices = computed(() => [
  { addDemo: true, icon: IconLayoutKanban, text: exampleText.value, title: t('example') },
  { addDemo: false, icon: IconSquare, text: t('emptyText'), title: t('empty') },
])

// Switching the target swaps the second issue's title, unless it was edited.
watch(
  () => state.target,
  (target, previous) => {
    const issue = state.issues.find((draft) => draft.id === secondIssue.id)
    if (issue && issue.title === secondIssueTitles[previous]) {
      issue.title = secondIssueTitles[target]
    }
  },
)

const statusOptions = computed(() =>
  state.statuses.map((status, index) => ({ label: status.name, value: String(index) })),
)

const statusIndexOf = (issue: DraftIssue) =>
  Math.max(
    0,
    state.statuses.findIndex((status) => status.id === issue.statusId),
  )

const setIssueStatus = (issue: DraftIssue, index: number) => {
  issue.statusId = state.statuses[index]!.id
}

const addStatus = () => {
  state.statuses.push(draftStatus('', 'InProgress'))
}

const addDemoDataAction = useApiAction(props.deps.addDemoData)
const completeAction = useApiAction(props.deps.complete)

const pending = computed(() => addDemoDataAction.pending.value || completeAction.pending.value)
const message = computed(() => addDemoDataAction.message.value ?? completeAction.message.value)

const addDemoData = () =>
  addDemoDataAction.execute({
    boardName: state.boardName.trim(),
    issues: state.issues.map((issue) => ({
      statusIndex: statusIndexOf(issue),
      title: issue.title.trim(),
    })),
    spaceKey: state.spaceKey,
    statuses: state.statuses.map(({ category, name }) => ({ category, name: name.trim() })),
    target: state.target,
  })

const submit = async () => {
  if (pending.value) {
    return
  }
  const demoDataAdded = props.spaces.length > 0 && state.addDemo
  if (demoDataAdded && !(await addDemoData())) {
    return
  }
  if (await completeAction.execute({ demoDataAdded })) {
    dialog.value?.close()
    await props.onCompleted()
  }
}

onMounted(() => dialog.value?.open())
</script>

<style scoped>
.setup-demo {
  display: grid;
  gap: var(--space-5);
}

.setup-choices {
  display: grid;
  gap: var(--space-2);
}

/* A card per way to start: the chosen one carries the accent border and fill, as a selection marker. */
.setup-choice {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  color: var(--color-text);
  column-gap: var(--space-3);
  cursor: pointer;
  display: grid;
  font: inherit;
  grid-template-columns: auto minmax(0, 1fr);
  padding: var(--space-3);
  row-gap: var(--space-1);
  text-align: start;
}

.setup-choice:hover:not(:disabled) {
  border-color: var(--color-border-hover);
}

.setup-choice[aria-pressed='true'] {
  background: var(--color-accent-soft);
  border-color: var(--color-accent);
}

.setup-choice:focus-visible {
  border-color: var(--color-focus);
  box-shadow: var(--shadow-focus);
  outline: none;
}

.setup-choice:disabled {
  cursor: default;
}

.setup-choice-icon {
  color: var(--color-muted);
  grid-row: 1 / span 2;
  height: var(--icon-size);
  margin-top: 0.125rem;
  width: var(--icon-size);
}

.setup-choice[aria-pressed='true'] .setup-choice-icon {
  color: var(--color-accent);
}

.setup-choice-title {
  font-weight: var(--font-weight-medium);
}

.setup-choice-text {
  color: var(--color-muted);
  font-size: var(--font-size-sm);
}

.setup-customize {
  justify-self: start;
}

.setup-customize-chevron {
  transition: rotate var(--duration-base) var(--ease-standard);
}

.setup-customize[aria-expanded='true'] .setup-customize-chevron {
  rotate: 180deg;
}

.setup-list {
  border: 0;
  display: grid;
  gap: var(--space-2);
  margin: 0;
  min-width: 0;
  padding: 0;
}

.setup-list legend {
  font-weight: var(--font-weight-medium);
  margin-bottom: var(--space-1);
  padding: 0;
}

.setup-hint {
  color: var(--color-muted);
  font-size: var(--font-size-sm);
  margin: 0;
}

.setup-row {
  align-items: center;
  display: grid;
  gap: var(--space-2);
  /* The select keeps room for its longest label, the title takes the rest. */
  grid-template-columns: minmax(0, 1fr) 10rem auto;
}

/* An issue's status is a short name, so its title gets the room the category select needs above. */
.setup-row-issue {
  grid-template-columns: minmax(0, 1fr) 8rem auto;
}

.setup-row-backlog {
  grid-template-columns: minmax(0, 1fr) auto;
}

.setup-add {
  justify-self: start;
}
</style>
