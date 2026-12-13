<template>
  <span>{{ t('space') }}:</span>
  <div class="history-value-change">
    <span :title="change.oldValue ?? t('none')">
      <AppIcon
        v-if="change.oldIcon"
        :icon="change.oldIcon"
        :style="{ color: change.oldColor ?? undefined }" />
      {{ change.oldValue ?? t('none') }}
    </span>
    <IconArrowRight />
    <span
      class="history-new-value"
      :title="change.newValue ?? t('none')">
      <AppIcon
        v-if="change.newIcon"
        :icon="change.newIcon"
        :style="{ color: change.newColor ?? undefined }" />
      {{ change.newValue ?? t('none') }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { IconArrowRight } from '@tabler/icons-vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import AppIcon from '#layers/workspace/app/shared/components/AppIcon.vue'

import type { HistorySpaceChangeViewModel } from '../HistoryTimeline.types'

defineProps<{ change: HistorySpaceChangeViewModel }>()

const { t } = useI18n({
  en: { none: 'None', space: 'Space' },
  ru: { none: 'Нет', space: 'Пространство' },
})
</script>
