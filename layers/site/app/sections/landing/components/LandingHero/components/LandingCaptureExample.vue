<template>
  <figure
    :aria-label="t('example')"
    class="capture">
    <TelegramChatPreview mode="save" />
    <span
      aria-hidden="true"
      class="arrow">
      <IconArrowDown stroke="2.4" />
    </span>
    <BoardsProductPreview view="issue" />
  </figure>
</template>

<script setup lang="ts">
import { IconArrowDown } from '@tabler/icons-vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BoardsProductPreview from '#layers/site/app/shared/components/BoardsProductPreview.vue'
import TelegramChatPreview from '#layers/site/app/shared/components/TelegramChatPreview.vue'

const { t } = useI18n({
  en: { example: 'A Telegram photo saved as issue WEB-42' },
  ru: { example: 'Фото из Telegram сохранено в задаче WEB-42' },
})
</script>

<style scoped>
.capture {
  display: grid;
  gap: 16px;
  margin: 0 auto;
  max-width: 530px;
  width: 100%;
}
.capture > :not(.arrow) {
  border: 1px solid var(--color-border);
  box-shadow: 0 4px 16px rgb(25 43 66 / 7%);
}
.arrow {
  color: var(--color-action);
  height: 32px;
  justify-self: center;
  width: 32px;
}
.arrow svg {
  height: 100%;
  width: 100%;
}
</style>
