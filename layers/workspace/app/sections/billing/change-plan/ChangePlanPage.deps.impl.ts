import type { components } from '#infrastructure/api/billing.generated'
import type { ApiClient, BillingApiClient } from '#infrastructure/api/client'
import { request } from '#infrastructure/api/request'

import type { BillingPlanViewModel, ChangePlanPageDeps } from './ChangePlanPage.deps'

type Schemas = components['schemas']
type PersonalTariff = Schemas['PersonalSubscriptionLaraueBoardsPersonalSubscription']

const isBoardsTariff = (tariff: Schemas['PersonalSubscription']): tariff is PersonalTariff =>
  tariff.type !== 'MarkdownTranslatorPersonal'

const mapPlan = (tariff: PersonalTariff | Schemas['TeamSubscription']): BillingPlanViewModel => ({
  currencyCode: tariff.currencyCode,
  formattedPrice: tariff.formattedPrice,
  id: tariff.id,
  isFree: Number(tariff.price ?? 0) === 0,
  issuesPerMonth: Number(tariff.limitIssuesPerMonth ?? 0) || undefined,
  storageAddonPrices: tariff.storageAddonPrices.map((price) => ({
    addonId: price.storageAddonId,
    formattedPrice: price.formattedPrice,
  })),
  storageMegabytes: Number(tariff.includedStorageMegabytes),
  title: tariff.title,
  tokens: Number(tariff.includedTokensCount),
})

export const createChangePlanPageDeps = (
  client: ApiClient,
  billingClient: BillingApiClient,
): ChangePlanPageDeps => ({
  apply: (body) => request(client.POST('/api/billing/plan-change', { body })),
  getPlans: async ({ signal }) => {
    const tariffs = await request(
      billingClient.GET('/api/tariffs', {
        params: { query: { CurrencyCode: 'USD', ServiceId: 'LaraueBoards' } },
        signal,
      }),
    )

    return {
      personal: tariffs.personalSubscriptions.filter(isBoardsTariff).map(mapPlan),
      storageAddons: tariffs.storageAddons.map((addon) => ({
        formattedPrice: addon.formattedPrice,
        id: addon.id,
        storageMegabytes: Number(addon.storageMegabytes),
        title: addon.title,
      })),
      team: tariffs.teamSubscriptions.map(mapPlan),
    }
  },
  preview: (body) => request(client.POST('/api/billing/plan-change/preview', { body })),
  startCheckout: async ({ currencyCode, itemId, kind, storageAddonId }) => {
    const checkout = await request(
      client.POST('/api/billing/checkout', {
        body: { currencyCode, itemId, kind, storageAddonId },
      }),
    )

    if (checkout.storageOverLimit) {
      return { ...checkout.storageOverLimit, kind: 'storageOverLimit' }
    }

    return { kind: 'payment', url: checkout.url ?? '' }
  },
  view: async ({ signal }) => {
    const summary = await request(client.GET('/api/billing/summary', { signal }))

    return {
      canPay: summary.canPay,
      hasPaidPeriod: Boolean(summary.autoRenews || (summary.periodEndsAt && !summary.periodResets)),
      kind: summary.$type === 'personal' ? 'personal' : 'team',
      storageAddonId: summary.storage.storageAddonId ?? null,
      storageUsedBytes: summary.storage.usedBytes,
      subscriptionCode: summary.subscriptionCode,
    }
  },
})
