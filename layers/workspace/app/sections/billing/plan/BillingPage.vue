<template>
  <QueryState
    :data="data"
    :error-title="t('loadError')"
    :loading-text="t('loading')"
    :message="message"
    :on-retry="refresh"
    :pending="pending">
    <template #default="{ data: page }">
      <section class="billing-page">
        <!-- The plan is the context of the figures under it, so it heads the section; a limit card keeps
             its own way to lift that limit. -->
        <BaseSectionHeader :title="t('plan')">
          <template #actions>
            <BaseButton
              variant="primary"
              @click="onChangePlan">
              <IconArrowsExchange />
              {{ t('changePlan') }}
            </BaseButton>
          </template>
        </BaseSectionHeader>
        <div class="plan-summary">
          <p>
            <strong>{{ page.subscriptionCode }}</strong>
            <span class="muted">
              {{ page.kind === 'personal' ? t('personalPlan') : t('teamPlan') }}
            </span>
          </p>
          <p
            v-if="page.periodEndsAt"
            class="muted">
            {{ periodText(page) }}
          </p>
        </div>

        <p v-if="page.scheduledChange">
          {{ scheduledText(page.scheduledChange, page.subscriptionCode) }}
        </p>
        <BaseButton
          v-if="paymentsAvailable && page.canPay && !page.periodResets && page.periodEndsAt"
          :loading="management.pending.value"
          @click="manage">
          {{ t('manage') }}
        </BaseButton>
        <p v-if="management.message.value">{{ management.message.value }}</p>

        <div class="usage-grid">
          <article class="usage-card">
            <span class="usage-label">{{ t('tokens') }}</span>
            <strong class="usage-value">
              {{ formatNumber(page.tokens.remaining + page.purchasedTokens.count) }}
            </strong>
            <div class="usage-bar">
              <span :style="{ width: usagePercent(page.tokens) }" />
            </div>
            <p class="usage-note muted">{{ tokensUsageText(page) }}</p>
            <BaseButton
              class="usage-action"
              @click="onBuyTokens">
              <IconCoins />
              {{ t('buyTokens') }}
            </BaseButton>
          </article>

          <article class="usage-card">
            <span class="usage-label">{{ t('storage') }}</span>
            <strong class="usage-value">
              {{ formatStorageSize(Math.max(0, page.storage.quotaBytes - page.storage.usedBytes)) }}
            </strong>
            <div class="usage-bar">
              <span
                :class="{ full: page.storage.usedBytes >= page.storage.quotaBytes }"
                :style="{ width: storagePercent(page) }" />
            </div>
            <p class="usage-note muted">
              {{
                t(
                  page.storage.usedBytes > page.storage.quotaBytes
                    ? 'storageOver'
                    : 'usedOfLimitInPlan',
                  {
                    limit: formatStorageSize(page.storage.quotaBytes),
                    used: formatStorageSize(page.storage.usedBytes),
                  },
                )
              }}
            </p>
            <BaseButton
              class="usage-action"
              @click="onChangePlan">
              <IconArrowsExchange />
              {{ t('getMoreStorage') }}
            </BaseButton>
          </article>

          <article
            v-if="page.issuesPerMonth"
            class="usage-card">
            <span class="usage-label">{{ t('issuesPerMonth') }}</span>
            <strong class="usage-value">{{ formatNumber(page.issuesPerMonth.remaining) }}</strong>
            <div class="usage-bar">
              <span :style="{ width: usagePercent(page.issuesPerMonth) }" />
            </div>
            <p class="usage-note muted">{{ issuesUsageText(page, page.issuesPerMonth) }}</p>
            <BaseButton
              class="usage-action"
              @click="onChangePlan">
              <IconArrowsExchange />
              {{ t('changePlan') }}
            </BaseButton>
          </article>

          <article
            v-if="page.kind === 'personal' && page.freeTeamOrganizations"
            class="usage-card">
            <span class="usage-label">{{ t('freeTeamOrganizations') }}</span>
            <strong class="usage-value">
              {{ formatNumber(page.freeTeamOrganizations.remaining) }}
            </strong>
            <div class="usage-bar">
              <span :style="{ width: usagePercent(page.freeTeamOrganizations) }" />
            </div>
            <p class="usage-note muted">
              {{
                t('usedOfLimitInPlan', {
                  limit: formatNumber(page.freeTeamOrganizations.limit),
                  used: formatNumber(page.freeTeamOrganizations.used),
                })
              }}
            </p>
            <BaseButton
              class="usage-action"
              @click="onChangePlan">
              <IconArrowsExchange />
              {{ t('changePlan') }}
            </BaseButton>
          </article>
        </div>
      </section>
    </template>
  </QueryState>
</template>

<script setup lang="ts">
import { IconArrowsExchange, IconCoins } from '@tabler/icons-vue'

import { useRuntimeConfig } from '#app'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import BaseSectionHeader from '#layers/core/app/ui/components/BaseSectionHeader.vue'
import type {
  BillingPageData,
  BillingPageDeps,
  BillingUsageViewModel,
} from '#layers/workspace/app/sections/billing/plan/BillingPage.deps'
import QueryState from '#layers/workspace/app/shared/components/QueryState.vue'
import { useApiAction } from '#layers/workspace/app/shared/composables/useApiAction'
import { useApiQuery } from '#layers/workspace/app/shared/composables/useApiQuery'
import { useFormatters } from '#layers/workspace/app/shared/composables/useFormatters'

const paymentsAvailable = Boolean(useRuntimeConfig().public.paddleClientToken)

const props = defineProps<{
  deps: BillingPageDeps
  onBuyTokens: () => void
  onChangePlan: () => void
}>()

const { t } = useI18n({
  en: {
    activeUntil: 'Plan ends on {date}',
    buyTokens: 'Buy tokens',
    changePlan: 'Change plan',
    currentPlan: 'Current plan',

    freeTeamOrganizations: 'Free team organizations left',
    getMoreStorage: 'Get more storage',
    issuesPerMonth: 'Issues left this month',
    loadError: 'Could not load billing summary',
    loading: 'Loading billing summary…',
    manage: 'Manage subscription',
    personalPlan: 'Personal plan',
    plan: 'Plan and usage',
    purchasedAll: '+ {count} purchased tokens that expire on {date}',
    purchasedNoDate: '+ {count} purchased tokens',
    purchasedPart: '+ {count} purchased tokens, {expiring} of them expire on {date}',
    renewsOn: 'Renews on {date}',
    resetsOn: 'Resets on {date}',
    scheduled: 'Switches to {plan} on {date}',
    storage: 'Storage left',
    storageChanges: 'Extra storage changes on {date}',
    storageEnds: 'Extra storage ends on {date}',
    storageOver:
      '{used} used of {limit}: new files can’t be attached until you delete some or get more storage',
    teamPlan: 'Team plan',
    tokens: 'Tokens left',
    unavailable: 'No management link is available for this plan.',
    usedOfLimitInPlan: '{used} used of {limit} in the plan',
    usedOfLimitInPlanResets: '{used} used of {limit} in the plan, resets on {date}',
  },
  ru: {
    activeUntil: 'Тариф закончится {date}',
    buyTokens: 'Купить токены',
    changePlan: 'Сменить тариф',
    currentPlan: 'Текущий тариф',

    freeTeamOrganizations: 'Осталось бесплатных командных организаций',
    getMoreStorage: 'Увеличить хранилище',
    issuesPerMonth: 'Осталось задач в этом месяце',
    loadError: 'Не удалось загрузить информацию о биллинге',
    loading: 'Загрузка информации о биллинге…',
    manage: 'Управление подпиской',
    personalPlan: 'Персональный тариф',
    plan: 'Тариф и лимиты',
    purchasedAll: '+ {count} купленных токенов, которые сгорят {date}',
    purchasedNoDate: '+ {count} купленных токенов',
    purchasedPart: '+ {count} купленных токенов, {expiring} из них сгорят {date}',
    renewsOn: 'Продление {date}',
    resetsOn: 'Обновится {date}',
    scheduled: 'Переход на {plan} — {date}',
    storage: 'Осталось места',
    storageChanges: 'Объём дополнительного места изменится {date}',
    storageEnds: 'Дополнительное место отключится {date}',
    storageOver:
      'занято {used} из {limit}: новые файлы нельзя прикрепить, пока вы не удалите часть файлов или не увеличите хранилище',
    teamPlan: 'Командный тариф',
    tokens: 'Осталось токенов',
    unavailable: 'Для этого тарифа нет ссылки для управления.',
    usedOfLimitInPlan: 'использовано {used} из {limit} в тарифе',
    usedOfLimitInPlanResets: 'использовано {used} из {limit} в тарифе, обновится {date}',
  },
})

const { formatDate, formatNumber, formatStorageSize } = useFormatters()

const { data, message, pending, refresh } = await useApiQuery('billing-summary', (signal) =>
  props.deps.view({ signal }),
)

// "Resets on 6 Nov" for a Free plan, whose allowance starts over, "Active until 6 Nov" for a paid one.
const management = useApiAction(props.deps.managementLink)
const manage = async () => {
  if (management.pending.value) {
    return
  }
  const result = await management.execute()
  if (result?.value) {
    window.location.assign(result.value)
  } else if (result) {
    management.message.value = t('unavailable')
  }
}
const scheduledText = (
  change: NonNullable<BillingPageData['scheduledChange']>,
  currentPlan: string,
) => {
  const date = formatDate(change.effectiveAt)
  if (change.tariffCode !== currentPlan) {
    return t('scheduled', { date, plan: change.tariffCode })
  }
  return t(change.storageAddonId ? 'storageChanges' : 'storageEnds', { date })
}
const periodText = (page: BillingPageData) =>
  page.periodEndsAt
    ? t(page.periodResets ? 'resetsOn' : page.autoRenews ? 'renewsOn' : 'activeUntil', {
        date: formatDate(page.periodEndsAt),
      })
    : ''

// The purchased tokens and when they expire. The date is the nearest one, so unless all the tokens expire
// then, it says how many it concerns: "+ 125,000 purchased tokens, 25,000 of them expire on 6 Apr 2027".
const purchasedText = (page: BillingPageData) => {
  const { count, expireAt, expiringCount } = page.purchasedTokens
  const formattedCount = formatNumber(count)
  if (!expireAt) {
    return t('purchasedNoDate', { count: formattedCount })
  }

  const date = formatDate(expireAt)

  return expiringCount === count
    ? t('purchasedAll', { count: formattedCount, date })
    : t('purchasedPart', { count: formattedCount, date, expiring: formatNumber(expiringCount) })
}

// One readable line: "0 used of 25,000 in the plan + 100,000 purchased tokens that expire on 6 Apr 2027".
const tokensUsageText = (page: BillingPageData) => {
  const inPlan = t('usedOfLimitInPlan', {
    limit: formatNumber(page.tokens.limit),
    used: formatNumber(page.tokens.used),
  })

  return page.purchasedTokens.count > 0 ? `${inPlan} ${purchasedText(page)}` : inPlan
}

// One readable line: "0 used of 500 in the plan, resets on 6 Nov 2026".
const issuesUsageText = (page: BillingPageData, usage: BillingUsageViewModel) => {
  const values = { limit: formatNumber(usage.limit), used: formatNumber(usage.used) }

  return page.issuesResetAt
    ? t('usedOfLimitInPlanResets', { ...values, date: formatDate(page.issuesResetAt) })
    : t('usedOfLimitInPlan', values)
}

const storagePercent = (page: BillingPageData) =>
  usagePercent({
    limit: page.storage.quotaBytes,
    remaining: 0,
    used: page.storage.usedBytes,
  })

const usagePercent = (usage: BillingUsageViewModel) =>
  `${usage.limit > 0 ? Math.min(100, Math.max(0, (usage.used / usage.limit) * 100)) : 0}%`
</script>

<style scoped>
.billing-page {
  align-content: start;
  display: grid;
  gap: var(--space-5);
}

.plan-summary {
  display: grid;
  gap: var(--space-1);
}

.plan-summary p {
  margin: 0;
}

.plan-summary strong {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  margin-right: var(--space-2);
}

.usage-grid {
  display: grid;
  gap: var(--space-3);
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
}

.usage-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border-surface);
  border-radius: var(--radius-card);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
}

.usage-label {
  color: var(--color-muted);
  font-weight: var(--font-weight-medium);
}

.usage-value {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
}

.usage-note {
  font-size: var(--font-size-sm);
  margin: 0;
}

.usage-action {
  align-self: flex-end;
  margin-top: auto;
}

.usage-bar {
  background: var(--color-soft);
  border-radius: var(--radius-full);
  height: 8px;
  overflow: hidden;
}

.usage-bar span {
  background: var(--color-accent);
  border-radius: inherit;
  display: block;
  height: 100%;
}

.usage-bar span.full {
  background: var(--color-danger);
}
</style>
