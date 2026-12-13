<template>
  <BaseSelect
    v-model="model"
    v-bind="$attrs"
    :disabled="disabled"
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
    :on-open="load"
    :options="visibleOptions"
    :placeholder="placeholder ?? t('select')">
    <template #icon="{ option }">
      <AppIcon
        v-if="option"
        class="select-icon"
        :icon="option.icon"
        :style="{ color: option.color }" />
      <SpaceIcon
        v-else
        class="select-icon" />
    </template>
  </BaseSelect>
</template>

<script setup lang="ts">
import { computed, useId, watch } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseSelect from '#layers/core/app/ui/components/BaseSelect.vue'
import AppIcon from '#layers/workspace/app/shared/components/AppIcon.vue'
import { useApiQuery } from '#layers/workspace/app/shared/composables/useApiQuery'
import { SpaceIcon } from '#layers/workspace/app/shared/constants/icons'

import type { SpaceSelectDeps, SpaceSelectOption } from './SpaceSelect.deps'

const props = withDefaults(
  defineProps<{
    deps: SpaceSelectDeps
    disabled?: boolean
    initialOption?: SpaceSelectOption
    organizationId?: string
    placeholder?: string
    // Loads at once and picks the only space, so a form with one choice needs no click.
    selectOnly?: boolean
  }>(),
  {
    disabled: false,
    initialOption: undefined,
    organizationId: undefined,
    selectOnly: false,
  },
)

const { t } = useI18n({
  en: {
    empty: 'No spaces available',
    loadError: 'Could not load spaces.',
    loading: 'Loading spaces…',
    select: 'Select space',
  },
  ru: {
    empty: 'Пространства недоступны',
    loadError: 'Не удалось загрузить пространства.',
    loading: 'Загрузка пространств…',
    select: 'Выберите пространство',
  },
})

defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ required: true })

const { clear, data, execute, message, pending, status } = await useApiQuery(
  `space-select:${useId()}`,
  (signal) => props.deps.loadSpaces({ organizationId: props.organizationId, signal }),
  { immediate: props.selectOnly },
)

const loaded = computed(() => status.value !== 'idle' && !pending.value)

const options = computed(() => data.value ?? [])

const visibleOptions = computed(() => {
  const initial = props.initialOption
  return initial &&
    initial.value === model.value &&
    !options.value.some((option) => option.value === initial.value)
    ? [initial, ...options.value]
    : options.value
})

const load = () => {
  if (data.value === undefined && !pending.value) {
    void execute()
  }
}

watch(
  [visibleOptions, model],
  ([loadedOptions, value]) => {
    const [only, ...others] = loadedOptions
    if (props.selectOnly && !value && only && others.length === 0) {
      model.value = only.value
    }
  },
  { immediate: true },
)

watch(
  () => props.organizationId,
  () => {
    clear()
    model.value = ''
    if (props.selectOnly) {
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
