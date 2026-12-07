<template>
  <div class="product">
    <header>
      <IconLayoutKanban />
      {{ t('space') }}
      <i>/</i>
      {{ t('sprint') }}
      <template v-if="isIssue">
        <i>/</i>
        WEB-42
      </template>
    </header>
    <div
      v-if="isIssue"
      class="detail">
      <strong>{{ t('title') }}</strong>
      <template v-if="view === 'issue'">
        <p>{{ t('report') }}</p>
        <div class="attachment-row">
          <div class="attachment">
            <CheckoutPreview thumbnail />
          </div>
          <button
            :aria-label="t('openPhoto')"
            class="expand-photo"
            :title="t('openPhoto')"
            type="button"
            @click="photoDialog?.showModal()">
            <IconZoomIn aria-hidden="true" />
          </button>
        </div>
        <dialog
          ref="photoDialog"
          :aria-label="t('openPhoto')"
          class="photo-dialog"
          @click.self="photoDialog?.close()">
          <button
            :aria-label="t('closePhoto')"
            type="button"
            @click="photoDialog?.close()">
            <IconX aria-hidden="true" />
          </button>
          <CheckoutPreview />
        </dialog>
      </template>
      <template v-else>
        <p>
          {{ t('assignee') }}
          <b class="person">{{ t('maya') }}</b>
        </p>
        <div class="comment">
          <b>{{ t('alex') }}</b>
          <br />
          {{ t('comment') }}
        </div>
      </template>
      <small>
        {{ t('source') }}
        <IconBrandTelegram aria-hidden="true" />
        {{ t('chat') }}
      </small>
    </div>
    <div
      v-else
      class="board">
      <div class="toolbar">
        <strong>{{ t('sprint') }}</strong>
        <span>
          <IconFilter />
          {{ view === 'filter' ? t('bugs') : t('filters') }}
        </span>
      </div>
      <div class="lanes">
        <div class="lane">
          <h4>{{ t('todo') }}</h4>
          <article>
            <small>WEB-42</small>
            <b>{{ t('title') }}</b>
            <em>{{ t('bug') }}</em>
          </article>
        </div>
        <div class="lane">
          <h4>{{ t('progress') }}</h4>
          <article>
            <small>WEB-39</small>
            <b>{{ view === 'filter' ? t('tax') : t('delivery') }}</b>
            <em>{{ view === 'filter' ? t('bug') : t('feature') }}</em>
          </article>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  IconBrandTelegram,
  IconFilter,
  IconLayoutKanban,
  IconZoomIn,
  IconX,
} from '@tabler/icons-vue'
import { computed, useTemplateRef } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'

import CheckoutPreview from './CheckoutPreview.vue'

const props = defineProps<{ view: 'board' | 'discussion' | 'filter' | 'issue' }>()
const photoDialog = useTemplateRef<HTMLDialogElement>('photoDialog')
const isIssue = computed(() => props.view === 'issue' || props.view === 'discussion')
const { t } = useI18n({
  en: {
    alex: 'Alex',
    assignee: 'Assignee',
    bug: 'Bug',
    bugs: 'Type · Bug',
    chat: 'Web Shop team',
    closePhoto: 'Close attachment preview',
    comment: 'Confirmed on checkout. Ready for review.',
    delivery: 'Show delivery estimates',
    feature: 'Feature',
    filters: 'Filters',
    maya: 'Maya',
    openPhoto: 'View attachment full screen',
    progress: 'In progress',
    report: 'This expired coupon still works.',
    source: 'Created via',
    space: 'Web Shop',
    sprint: 'Sprint 12',
    tax: 'Correct the tax total',
    title: 'Fix expired coupons',
    todo: 'To do',
  },
  ru: {
    alex: 'Алексей',
    assignee: 'Исполнитель',
    bug: 'Ошибка',
    bugs: 'Тип · Ошибка',
    chat: 'Команда магазина',
    closePhoto: 'Закрыть предпросмотр вложения',
    comment: 'Проверил при оформлении заказа. Можно отдавать на ревью.',
    delivery: 'Показать сроки доставки',
    feature: 'Улучшение',
    filters: 'Фильтры',
    maya: 'Майя',
    openPhoto: 'Открыть вложение на весь экран',
    progress: 'В работе',
    report: 'Просроченный промокод всё ещё работает.',
    source: 'Создано через',
    space: 'Магазин',
    sprint: 'Спринт 12',
    tax: 'Исправить расчёт налога',
    title: 'Исправить проверку промокодов',
    todo: 'К работе',
  },
})
</script>

<style scoped>
.product {
  background: #fff;
  border: 1px solid #dbe2ea;
  border-radius: 12px;
  color: #223148;
  overflow: hidden;
  text-align: start;
  width: 100%;
}

header,
.toolbar,
.toolbar span,
.detail small {
  align-items: center;
  display: flex;
  gap: 7px;
}

header {
  border-bottom: 1px solid #e4e8ee;
  flex-wrap: wrap;
  font-size: 0.84rem;
  font-weight: 600;
  padding: 12px 16px;
}

svg {
  color: #4777a2;
  height: 16px;
  width: 16px;
}

i,
small {
  color: #5c697b;
  font-style: normal;
}

.detail,
.board {
  padding: clamp(12px, 2vw, 24px);
}

.detail {
  display: grid;
  gap: 10px;
}

.attachment-row {
  position: relative;
  width: fit-content;
}

.attachment {
  border: 1px solid var(--color-divider);
  border-radius: var(--radius-control);
  height: 64px;
  overflow: hidden;
  width: 160px;
}

.expand-photo {
  align-items: center;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  cursor: pointer;
  display: inline-flex;
  height: 24px;
  justify-content: center;
  padding: 0;
  position: absolute;
  right: 0;
  top: 0;
  width: 24px;
}

.photo-dialog {
  background: #182332;
  border: 0;
  height: 100dvh;
  inset: 0;
  margin: 0;
  max-height: none;
  max-width: none;
  padding: 24px;
  width: 100vw;
}

.photo-dialog[open] {
  display: grid;
  place-items: center;
}

.photo-dialog > .checkout {
  width: min(100%, 580px);
}

.photo-dialog::backdrop {
  background: rgb(18 28 44 / 76%);
}

.photo-dialog button {
  background: white;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  display: grid;
  height: 32px;
  place-content: center;
  position: absolute;
  right: 16px;
  top: 16px;
  width: 32px;
}

.person,
.toolbar span {
  background: #edf1fa;
  border-radius: 5px;
  font-size: 0.84rem;
  padding: 4px 7px;
}

.comment {
  border-inline-start: 3px solid #99afdb;
  padding: 5px 10px;
}

.toolbar {
  justify-content: space-between;
  margin-bottom: 15px;
}

.toolbar strong {
  font-size: 1.35rem;
}

.lanes {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.lane {
  background: #f3f5f8;
  border-radius: 7px;
  padding: 10px;
}

h4 {
  font-size: 0.86rem;
  margin-bottom: 10px;
}

h4::before {
  border: 2px solid #78879b;
  border-radius: 50%;
  content: '';
  display: inline-block;
  height: 7px;
  margin-inline-end: 5px;
  width: 7px;
}

.lane + .lane h4::before {
  border-color: #5282d8;
}

article {
  background: white;
  border: 1px solid #e0e4ed;
  border-radius: 6px;
  display: grid;
  gap: 7px;
  padding: 10px;
}

em {
  background: #e6f0f4;
  border-radius: 4px;
  color: #37637a;
  font-size: 0.78rem;
  font-style: normal;
  justify-self: start;
  padding: 2px 6px;
}

@media (width <= 440px) {
  .lanes {
    grid-template-columns: 1fr;
  }
}
</style>
