<template>
  <section class="waiting">
    <span class="waiting-badge"><IconLock /></span>
    <h2>{{ t('title', { organization: organizationName }) }}</h2>
    <p>{{ t('noAccess', { organization: organizationName }) }}</p>
    <p class="muted">{{ t('meanwhile') }}</p>
    <div class="waiting-actions">
      <BaseButton
        :loading="checking"
        variant="primary"
        @click="onCheckAgain">
        <IconRefresh />
        {{ t('checkAgain') }}
      </BaseButton>
      <!-- The picker lists the personal organization, with its Getting started board. -->
      <BaseButton to="/organizations">
        {{ t('personal') }}
      </BaseButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import { IconLock, IconRefresh } from '@tabler/icons-vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'

// A member who joined sees no space until an admin gives them access (BRD-398): an empty list of
// issues and a "create one" hint would tell them nothing they can act on.
defineProps<{
  checking: boolean
  onCheckAgain: () => Promise<void> | void
  organizationName: string
}>()

const { t } = useI18n({
  en: {
    checkAgain: 'Check again',
    meanwhile: 'Meanwhile, you can try things out in your personal organization.',
    noAccess:
      'You don’t have access to any of its spaces yet. Ask an admin of {organization} to give you access; the spaces will appear here once they do.',
    personal: 'Go to my personal organization',
    title: 'You’ve joined {organization}',
  },
  ru: {
    checkAgain: 'Проверить ещё раз',
    meanwhile: 'А пока можно освоиться в личной организации.',
    noAccess:
      'У вас пока нет доступа ни к одному пространству. Попросите администратора {organization} дать доступ — пространства появятся здесь.',
    personal: 'Перейти в личную организацию',
    title: 'Вы присоединились к {organization}',
  },
})
</script>

<style scoped>
.waiting {
  display: grid;
  gap: var(--space-3);
  justify-items: center;
  margin: 0 auto;
  max-width: 480px;
  padding: var(--space-8) var(--space-4);
  text-align: center;
}

.waiting h2 {
  font-size: var(--font-size-lg);
  margin: 0;
}

.waiting p {
  font-size: var(--font-size-small);
  line-height: 1.6;
  margin: 0;
}

.waiting-badge {
  background: var(--color-accent-soft);
  border-radius: var(--radius-card);
  color: var(--color-accent);
  display: grid;
  height: 56px;
  place-items: center;
  width: 56px;
}

.waiting-badge .tabler-icon {
  height: 28px;
  width: 28px;
}

.waiting-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  justify-content: center;
  margin-top: var(--space-2);
}
</style>
