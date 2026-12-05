<template>
  <BaseSelect
    v-bind="$attrs"
    :disabled="disabled || !spaceKey"
    :loading="pending"
    :message="
      message
        ? t('loadError')
        : pending
          ? t('loading')
          : loaded && visibleOptions.length === 0
            ? t('empty')
            : undefined
    "
    :model-value="model"
    :on-open="load"
    :options="visibleOptions"
    :placeholder="placeholder ?? t('select')"
    @update:model-value="select">
    <template #icon="{ option }">
      <component
        :is="option?.isBacklog ? IconListDetails : BoardIcon"
        class="select-icon"
        :style="{ color: option?.isBacklog ? undefined : option?.color }" />
    </template>
  </BaseSelect>
</template>

<script setup lang="ts">
import { IconListDetails } from '@tabler/icons-vue'
import { computed, useId, watch } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseSelect from '#layers/core/app/ui/components/BaseSelect.vue'
import { useApiQuery } from '#layers/workspace/app/shared/composables/useApiQuery'
import { BoardIcon } from '#layers/workspace/app/shared/constants/icons'

import type { BoardSelectDeps, BoardSelectOption } from './BoardSelect.deps'

const props = withDefaults(
  defineProps<{
    deps: BoardSelectDeps
    disabled?: boolean
    excludedValue?: string
    initialOption?: BoardSelectOption
    placeholder?: string
    // Loads as soon as there is a space and picks its only board, so a form with one choice needs
    // no click.
    selectOnly?: boolean
    spaceKey: string
  }>(),
  {
    disabled: false,
    excludedValue: undefined,
    initialOption: undefined,
    selectOnly: false,
  },
)

const { t } = useI18n({
  en: {
    empty: 'No boards available',
    loadError: 'Could not load boards.',
    loading: 'Loading boards…',
    select: 'Select board',
  },
  ru: {
    empty: 'Доски недоступны',
    loadError: 'Не удалось загрузить доски.',
    loading: 'Загрузка досок…',
    select: 'Выберите доску',
  },
})

defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ required: true })
// Whether the picked board is the space's backlog, which has no statuses to pick.
const isBacklog = defineModel<boolean>('isBacklog', { default: false })

const { clear, data, execute, message, pending, status } = await useApiQuery(
  `board-select:${useId()}`,
  (signal) => props.deps.loadBoards({ signal, spaceKey: props.spaceKey }),
  { immediate: props.selectOnly && Boolean(props.spaceKey) },
)

const loaded = computed(() => status.value !== 'idle' && !pending.value)

const visibleOptions = computed(() => {
  const initial = props.initialOption
  const options = props.excludedValue
    ? (data.value ?? []).filter((option) => option.value !== props.excludedValue)
    : (data.value ?? [])
  return initial &&
    initial.value === model.value &&
    initial.value !== props.excludedValue &&
    !options.some((option) => option.value === initial.value)
    ? [initial, ...options]
    : options
})

const isBacklogOption = (value: string) =>
  visibleOptions.value.find((option) => option.value === value)?.isBacklog ?? false

// The flag goes out before the board: the parent hides its status select in the same update, so the
// select never loads the backlog's statuses.
const select = (value: string) => {
  isBacklog.value = isBacklogOption(value)
  model.value = value
}

watch(
  () => isBacklogOption(model.value),
  (value) => {
    isBacklog.value = value
  },
  { immediate: true },
)

const load = () => {
  if (props.spaceKey && data.value === undefined && !pending.value) {
    void execute()
  }
}

watch(
  [visibleOptions, model],
  ([options, value]) => {
    const [only, ...others] = options
    if (props.selectOnly && !value && only && others.length === 0) {
      select(only.value)
    }
  },
  { immediate: true },
)

watch(
  () => props.spaceKey,
  () => {
    clear()
    model.value = ''
    if (props.selectOnly && props.spaceKey) {
      void execute()
    }
  },
)
</script>

<style scoped>
.select-icon {
  color: var(--color-muted);
}
</style>
