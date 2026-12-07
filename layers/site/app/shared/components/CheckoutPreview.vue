<template>
  <div
    :aria-label="t('coupon')"
    class="checkout"
    :class="{ thumbnail }">
    <div class="coupon">
      <small>{{ t('coupon') }}</small>
      <strong>SPRING20</strong>
      <span>−20%</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '#layers/core/app/i18n/useI18n'

defineProps<{ thumbnail?: boolean }>()

const { t } = useI18n({
  en: { coupon: 'Applied discount' },
  ru: { coupon: 'Скидка применена' },
})
</script>

<style scoped>
.checkout {
  background: repeating-linear-gradient(125deg, #f5deca 0 12px, #f0d6c1 13px 14px);
  border-radius: 7px;
  color: #422f28;
  padding: 12px 16px;
}

.coupon {
  align-items: center;
  background: #fffaf4;
  border-radius: 5px;
  box-shadow: 0 3px 8px #70513f20;
  display: grid;
  gap: 2px 12px;
  grid-template-columns: 1fr auto;
  padding: 8px 12px;
}

small {
  font-size: 0.78rem;
  grid-column: 1;
}

strong {
  font-family: monospace;
  grid-column: 1;
  letter-spacing: 0.06em;
}

span {
  border-left: 1px dashed #b89e8a;
  color: #99502e;
  font-weight: 700;
  grid-area: 1 / 2 / 3 / 3;
  padding-left: 10px;
}
.thumbnail {
  border-radius: 0;
  height: 100%;
  overflow: hidden;
  padding: 5px;
}

.thumbnail .coupon {
  align-content: center;
  column-gap: 6px;
  font-size: 0.75rem;
  height: 100%;
  padding: 4px 8px;
  white-space: nowrap;
}

.thumbnail small {
  font-size: 0.65rem;
}

.thumbnail span {
  padding-left: 6px;
}
</style>
