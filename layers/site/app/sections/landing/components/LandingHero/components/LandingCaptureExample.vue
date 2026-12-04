<template>
  <figure
    :aria-label="t('example')"
    class="capture">
    <TelegramChatPreview mode="save" />
    <BoardsProductPreview view="issue" />
  </figure>
</template>

<script setup lang="ts">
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
.capture > * {
  border: 1px solid var(--color-border);
  box-shadow: 0 4px 16px rgb(25 43 66 / 7%);
}
</style>
