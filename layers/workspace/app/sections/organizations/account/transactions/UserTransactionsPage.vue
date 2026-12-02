<template>
  <QueryState
    :data="data"
    :error-title="t('loadError')"
    :loading-text="t('loading')"
    :message="message"
    :on-retry="refresh"
    :pending="pending">
    <template #default="{ data: pageData }">
      <section class="transactions-section">
        <BaseSectionHeader :title="t('transactions')" />
        <TransactionsTable
          v-if="pageData.transactions.length"
          :labels="tableLabels"
          :rows="toTableRows(pageData.transactions)" />
        <BaseEmptyState
          v-else
          :hint="t('emptyHint')"
          :title="t('empty')" />

        <PaginationControl
          :has-next-page="pageData.hasNextPage"
          :page="page"
          @update:page="updatePage" />
      </section>
    </template>
  </QueryState>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseEmptyState from '#layers/core/app/ui/components/BaseEmptyState.vue'
import BaseSectionHeader from '#layers/core/app/ui/components/BaseSectionHeader.vue'
import PaginationControl from '#layers/workspace/app/shared/components/PaginationControl.vue'
import QueryState from '#layers/workspace/app/shared/components/QueryState.vue'
import TransactionsTable from '#layers/workspace/app/shared/components/TransactionsTable.vue'
import { useApiQuery } from '#layers/workspace/app/shared/composables/useApiQuery'
import { useFormatters } from '#layers/workspace/app/shared/composables/useFormatters'

import type {
  TransactionReason,
  TransactionStatus,
  TransactionViewModel,
  UserTransactionsPageDeps,
} from './UserTransactionsPage.deps'

const props = defineProps<{ deps: UserTransactionsPageDeps }>()

const { t } = useI18n({
  en: {
    date: 'Date',
    delta: 'Token change',
    empty: 'No transactions yet',
    emptyHint: 'Token grants and spending will appear here.',
    loadError: 'Could not load transactions',
    loading: 'Loading transactions…',
    reason: 'Reason',
    reasonDailyGrant: 'Daily grant',
    reasonExpiry: 'Expiry',
    reasonPurchase: 'Purchase',
    reasonRevoked: 'Payment reversed',
    reasonSpend: 'Spend',
    reasonTariffGrant: 'Plan grant',
    status: 'Status',
    statusCanceled: 'Canceled',
    statusConfirmed: 'Confirmed',
    statusStarted: 'Started',
    transactions: 'Transactions',
  },
  ru: {
    date: 'Дата',
    delta: 'Изменение токенов',
    empty: 'Операций пока нет',
    emptyHint: 'Здесь появятся начисления и списания токенов.',
    loadError: 'Не удалось загрузить операции',
    loading: 'Загрузка операций…',
    reason: 'Причина',
    reasonDailyGrant: 'Ежедневное начисление',
    reasonExpiry: 'Истечение срока',
    reasonPurchase: 'Покупка',
    reasonRevoked: 'Отмена платежа',
    reasonSpend: 'Списание',
    reasonTariffGrant: 'Начисление по тарифу',
    status: 'Статус',
    statusCanceled: 'Отменена',
    statusConfirmed: 'Подтверждена',
    statusStarted: 'Начата',
    transactions: 'Транзакции',
  },
})

const page = ref(1)
const { formatDateTime, formatNumber } = useFormatters()
const { data, message, pending, refresh } = await useApiQuery(
  () => `billing-transactions:${page.value}`,
  (signal) => props.deps.view({ page: page.value, signal }),
)

const tableLabels = computed(() => ({
  date: t('date'),
  delta: t('delta'),
  reason: t('reason'),
  status: t('status'),
}))

const reasonLabel = (reason: TransactionReason) => {
  const labels: Record<TransactionReason, string> = {
    DailyGrant: t('reasonDailyGrant'),
    Expiry: t('reasonExpiry'),
    Purchase: t('reasonPurchase'),
    Revoked: t('reasonRevoked'),
    Spend: t('reasonSpend'),
    TariffGrant: t('reasonTariffGrant'),
  }
  return labels[reason]
}

const statusLabel = (status: TransactionStatus) => {
  const labels: Record<TransactionStatus, string> = {
    Canceled: t('statusCanceled'),
    Confirmed: t('statusConfirmed'),
    Started: t('statusStarted'),
  }
  return labels[status]
}

const toTableRows = (transactions: TransactionViewModel[]) =>
  transactions.map((transaction) => ({
    createdAt: transaction.createdAt,
    createdAtLabel: formatDateTime(transaction.createdAt),
    delta: transaction.delta,
    deltaLabel: `${transaction.delta > 0 ? '+' : ''}${formatNumber(transaction.delta)}`,
    error: transaction.error,
    id: transaction.id,
    ownerName: transaction.ownerName,
    reason: reasonLabel(transaction.reason),
    status: statusLabel(transaction.status),
    statusClass: transaction.status.toLowerCase(),
  }))

const updatePage = (value: number) => (page.value = value)
</script>

<style scoped>
.transactions-section {
  align-content: start;
  display: grid;
  gap: var(--space-5);
}
</style>
