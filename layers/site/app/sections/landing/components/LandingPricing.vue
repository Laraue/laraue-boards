<template>
  <LandingSection
    :post-title="t(paymentsAvailable ? 'pricing_sub' : 'pricing_paused')"
    :title="t('pricing_title')"
    type="alt">
    <div
      v-if="!tariffs"
      class="pricing-error"
      role="alert">
      {{ t('load_error') }}
    </div>
    <template v-else>
      <div
        :aria-label="t('pricing_label')"
        class="plan-switch"
        role="group">
        <button
          v-for="option in availableGroups"
          :key="option.key"
          :aria-pressed="group?.key === option.key"
          type="button"
          @click="selection = option.key">
          {{ t(option.label) }}
        </button>
      </div>
      <div
        v-if="group"
        class="pricing-group">
        <p class="pricing-group-note">{{ t(group.note) }}</p>
        <div
          :aria-label="t(group.label)"
          class="comparison"
          role="region"
          tabindex="0">
          <table>
            <thead>
              <tr>
                <th scope="col">{{ t('plan') }}</th>
                <th
                  v-for="tariff in group.tariffs"
                  :key="tariff.id"
                  scope="col">
                  {{ tariff.title }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">{{ t('price') }}</th>
                <td
                  v-for="tariff in group.tariffs"
                  :key="tariff.id">
                  <strong>{{ tariff.formattedPrice }}</strong>
                  / {{ billingLabel(tariff) }}
                  <template v-if="group.perSeat && !isFreeTariff(tariff)">
                    · {{ t('per_seat') }}
                  </template>
                </td>
              </tr>
              <tr>
                <th scope="row">{{ t('issues') }}</th>
                <td
                  v-for="tariff in group.tariffs"
                  :key="tariff.id">
                  {{ tariff.issuesPerMonth?.toLocaleString(locale) ?? '—' }}
                </td>
              </tr>
              <tr>
                <th scope="row">{{ t('storage') }}</th>
                <td
                  v-for="tariff in group.tariffs"
                  :key="tariff.id">
                  {{ formatStorage(tariff.storageMegabytes) }}
                </td>
              </tr>
              <tr>
                <th scope="row">{{ t('tokens_title') }}</th>
                <td
                  v-for="tariff in group.tariffs"
                  :key="tariff.id">
                  {{ tokensFeature(tariff, group.perSeat) }}
                </td>
              </tr>
              <tr v-if="!group.perSeat">
                <th scope="row">{{ t('organizations') }}</th>
                <td
                  v-for="tariff in group.tariffs"
                  :key="tariff.id">
                  {{
                    tariff.freeOrganizations === null
                      ? t('feature_unlimited_orgs')
                      : (tariff.freeOrganizations ?? '—')
                  }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <a
          class="pricing-card-cta"
          href="/organizations">
          {{ t('price_cta') }}
        </a>
      </div>
      <!-- What the plans don't say on their own: what tokens pay for, and how to get more storage. Headed like
           the plan groups above it. -->
      <div class="pricing-group">
        <div class="pricing-group-label">
          <LandingIcon name="gear" />
          {{ t('extras_label') }}
        </div>
        <p class="pricing-group-note">
          {{ t('extras_note') }}
        </p>
      </div>
      <div class="pricing-extras">
        <LandingInfoCard
          :description="t('tokens_note')"
          :items="packPrices"
          :link-href="tokensDocsHref"
          :link-text="t('tokens_link')"
          :title="t('tokens_title')">
          <template #icon>
            <LandingIcon name="sparkle" />
          </template>
        </LandingInfoCard>
        <LandingInfoCard
          v-if="storageAddons.length"
          :description="t('storage_note')"
          :items="storageAddons"
          :link-href="storageDocsHref"
          :link-text="t('storage_link')"
          :title="t('storage_title')">
          <template #icon>
            <LandingIcon name="database" />
          </template>
        </LandingInfoCard>
      </div>
      <!-- The period is an element of its own: Vue drops the line break between two elements, but not one
           before plain text, which would show as a space before the period. -->
      <p class="pricing-terms">
        {{ t('terms_note') }}
        <NuxtLink :to="localePath('terms', locale)">{{ t('terms_link') }}</NuxtLink>
        <span>.</span>
      </p>
    </template>
  </LandingSection>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import { useRuntimeConfig } from '#app'
import { NuxtLink } from '#components'
import { useLocalePath } from '#imports'
import { useI18n } from '#layers/core/app/i18n/useI18n'

import type { LandingTariff, LandingTariffs, LandingTokenPack } from '../LandingPage.deps'
import LandingIcon from './LandingIcon.vue'
import LandingInfoCard from './LandingInfoCard.vue'
import LandingSection from './LandingSection.vue'

const props = defineProps<{
  tariffs: LandingTariffs | undefined
  tokenPacks: LandingTokenPack[] | undefined
}>()

const paymentsAvailable = Boolean(useRuntimeConfig().public.paddleClientToken)
const { locale, t } = useI18n({
  en: {
    billing_label_forever: 'forever',
    billing_label_month: 'month',
    billing_label_n_months: 'every {count} months',
    extras_label: 'Tokens and storage',
    extras_note:
      'What every plan comes with beyond its limits: tokens for the AI features and space for the files you attach.',
    feature_free_orgs: '{count} free team organization(s)',
    feature_issues: 'Up to {count} issues / month',
    feature_storage: '{size} of file storage',
    feature_storage_org: '{size} of file storage for the whole organization',
    feature_tokens: '{count} tokens included',
    feature_tokens_monthly: '{count} tokens / month',
    feature_tokens_monthly_org: '{count} tokens / month for the whole organization',
    feature_tokens_per_seat: '{count} tokens per seat',
    feature_unlimited_orgs: 'Unlimited team organizations',
    issues: 'Issues per month',
    load_error: "Couldn't load pricing right now — please try again later.",
    organizations: 'Included team organizations',
    per_month: 'month',
    per_seat: 'per seat',
    personal_label: 'For individuals',
    personal_pricing_note:
      'Personal plans belong to your account: the included tokens and limits are yours, not shared with a team.',
    plan: 'Plan',
    price: 'Price',
    price_cta: 'Get started',
    pricing_label: 'Pricing',
    pricing_paused:
      'Free plans are available. Payments for paid plans and token packs are temporarily unavailable.',
    pricing_sub: 'Free to start, both for individuals and teams. Upgrade only when you need more.',
    pricing_title: 'Simple, honest pricing',
    storage: 'File storage',
    storage_addon: '{size} for {price} / {period}',
    storage_link: 'How storage works',
    storage_note:
      'Files you attach count toward your plan’s storage. A paid plan can get more, paid together with it every month:',
    storage_title: 'Extra storage',
    team_label: 'For teams',
    team_pricing_note:
      'Paid plans are priced per seat, and their included tokens are per seat, combined across your whole team. The Free plan is per organization.',
    terms_link: 'public offer',
    terms_note: 'Prices are in USD before applicable taxes. Paying for a plan means you accept the',
    token_pack: '{count} tokens for {price}',
    token_pack_forever: '{price} · no expiry',
    token_pack_valid: '{price} · valid for {months} mo.',
    tokens_link: 'How tokens work',
    tokens_note:
      'Tokens pay for the AI features: /aisave in Telegram and the AI in the web app. Packs are one-time purchases used after your plan’s tokens.',
    tokens_title: 'AI tokens',
  },
  ru: {
    billing_label_forever: 'навсегда',
    billing_label_month: 'месяц',
    billing_label_n_months: 'раз в {count} мес.',
    extras_label: 'Токены и место',
    extras_note: 'Что ещё входит в каждый тариф: токены для функций ИИ и место для файлов.',
    feature_free_orgs: 'Бесплатных командных организаций: {count}',
    feature_issues: 'До {count} задач в месяц',
    feature_storage: '{size} для файлов',
    feature_storage_org: '{size} для файлов на всю организацию',
    feature_tokens: '{count} токенов в тарифе',
    feature_tokens_monthly: '{count} токенов в месяц',
    feature_tokens_monthly_org: '{count} токенов в месяц на всю организацию',
    feature_tokens_per_seat: '{count} токенов за каждое место',
    feature_unlimited_orgs: 'Командных организаций — без ограничений',
    issues: 'Задач в месяц',
    load_error: 'Не удалось загрузить тарифы — попробуйте позже.',
    organizations: 'Командные организации',
    per_month: 'месяц',
    per_seat: 'за место',
    personal_label: 'Для себя',
    personal_pricing_note:
      'Личный тариф привязан к вашей учётной записи: его токены и лимиты — только ваши, а не общие с командой.',
    plan: 'Тариф',
    price: 'Цена',
    price_cta: 'Начать',
    pricing_label: 'Цены',
    pricing_paused:
      'Бесплатные тарифы доступны. Оплата платных тарифов и пакетов токенов временно недоступна.',
    pricing_sub:
      'Начать можно бесплатно — и одному, и командой. Платите, только когда понадобится больше.',
    pricing_title: 'Просто и честно',
    storage: 'Место для файлов',
    storage_addon: '{size} за {price} / {period}',
    storage_link: 'Как хранятся файлы',
    storage_note:
      'Прикреплённые файлы занимают место тарифа. К платному тарифу можно докупить место, оно оплачивается вместе с тарифом каждый месяц:',
    storage_title: 'Дополнительное место',
    team_label: 'Для команд',
    team_pricing_note:
      'Платные тарифы оплачиваются за каждое место, токены указаны на одно место и складываются для всей команды. Бесплатный тариф действует на всю организацию.',
    terms_link: 'публичной офертой',
    terms_note:
      'Цены указаны в долларах США без учёта налогов. Оплата тарифа означает, что вы согласны с',
    token_pack: '{count} токенов за {price}',
    token_pack_forever: '{price} · без срока действия',
    token_pack_valid: '{price} · срок действия: {months} мес.',
    tokens_link: 'Как работают токены',
    tokens_note:
      'Токены расходуют функции ИИ: /aisave в Telegram и ИИ в веб-приложении. Пакеты покупаются разово и расходуются после токенов тарифа.',
    tokens_title: 'Токены ИИ',
  },
})
const localePath = useLocalePath()
const packPrices = computed(() =>
  props.tokenPacks?.map((pack) => {
    const price = t('token_pack', {
      count: pack.tokens.toLocaleString(locale.value),
      price: pack.formattedPrice,
    })
    return pack.expirationMonths === null
      ? t('token_pack_forever', { price })
      : t('token_pack_valid', { months: pack.expirationMonths, price })
  }),
)
const tokensDocsHref = computed(() =>
  localePath(
    { name: 'documentation-path', params: { path: ['features', 'tokens'] } },
    locale.value,
  ),
)
const storageDocsHref = computed(() =>
  localePath({ name: 'documentation-path', params: { path: ['features', 'media'] } }, locale.value),
)

// Binary units, the way the plans count storage: 1024 MB is 1 GB. Intl names the units in the locale's language.
const formatStorage = (megabytes: number): string =>
  new Intl.NumberFormat(locale.value, {
    maximumFractionDigits: 1,
    style: 'unit',
    unit: megabytes >= 1024 ? 'gigabyte' : 'megabyte',
    unitDisplay: 'short',
  }).format(megabytes >= 1024 ? megabytes / 1024 : megabytes)

// One line per add-on: "+10 GB for 84₽ / month".
const storageAddons = computed(() =>
  (props.tariffs?.storageAddons ?? []).map((addon) =>
    t('storage_addon', {
      period: t('per_month'),
      price: addon.formattedPrice,
      size: `+${formatStorage(addon.storageMegabytes)}`,
    }),
  ),
)

const groups = computed(() => {
  if (!props.tariffs) {
    return []
  }

  return [
    {
      key: 'team',
      label: 'team_label',
      note: 'team_pricing_note',
      perSeat: true,
      tariffs: props.tariffs.team,
    },
    {
      key: 'personal',
      label: 'personal_label',
      note: 'personal_pricing_note',
      perSeat: false,
      tariffs: props.tariffs.personal,
    },
  ] as const
})

const billingLabel = (tariff: LandingTariff): string => {
  if (tariff.billing.period === 'forever') {
    return t('billing_label_forever')
  }
  return tariff.billing.duration === 1
    ? t('billing_label_month')
    : t('billing_label_n_months', { count: tariff.billing.duration })
}

// A Free plan never renews, so its tokens are a monthly allowance - and for teams it belongs to the
// whole organization, not to each seat.
const isFreeTariff = (tariff: LandingTariff): boolean => tariff.billing.period === 'forever'

const tokensFeature = (tariff: LandingTariff, perSeat: boolean): string => {
  const count = tariff.tokens.toLocaleString(locale.value)
  if (isFreeTariff(tariff)) {
    return t(perSeat ? 'feature_tokens_monthly_org' : 'feature_tokens_monthly', { count })
  }
  return t(perSeat ? 'feature_tokens_per_seat' : 'feature_tokens', { count })
}

const selection = ref<'personal' | 'team'>('team')
const availableGroups = computed(() => groups.value.filter((group) => group.tariffs.length))
const group = computed(
  () =>
    availableGroups.value.find((option) => option.key === selection.value) ??
    availableGroups.value[0],
)
</script>

<style scoped>
.pricing-error {
  background: var(--color-danger-soft);
  border: 1px solid color-mix(in srgb, var(--color-danger) 35%, transparent);
  border-radius: var(--radius-card);
  color: var(--color-danger);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  padding: 16px 20px;
}

.pricing-group + .pricing-group {
  margin-top: 48px;
}

.pricing-extras {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
}

.pricing-terms {
  color: var(--color-muted);
  font-size: var(--font-size-sm);
  line-height: 1.6;
  margin-top: 24px;
}

.pricing-terms a {
  color: var(--color-accent);
}

.pricing-group-label {
  align-items: center;
  color: var(--color-text);
  display: flex;
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-semibold);
  gap: 10px;
  margin-bottom: 6px;
}

.pricing-group-label :deep(.landing-icon) {
  color: var(--color-accent);
  height: 22px;
  width: 22px;
}

.pricing-group-note {
  color: var(--color-muted);
  font-size: var(--font-size-md);
  line-height: 1.55;
  margin-bottom: 20px;
  max-width: 70ch;
}

.plan-switch {
  display: flex;
  gap: 4px;
  margin-bottom: 16px;
}
.plan-switch button {
  background: transparent;
  border: 1px solid var(--color-divider);
  border-radius: var(--radius-control);
  color: var(--color-muted);
  cursor: pointer;
  font: inherit;
  padding: 9px 16px;
}
.plan-switch [aria-pressed='true'] {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.comparison {
  overflow-x: auto;
}
table {
  border-collapse: collapse;
  text-align: start;
  width: 100%;
}
th,
td {
  border-bottom: 1px solid var(--color-divider);
  min-width: 9rem;
  padding: 16px;
  text-align: start;
}
thead {
  background: var(--color-accent-soft);
}
tbody th {
  color: var(--color-muted);
  font-weight: 500;
}
.pricing-card-cta {
  color: var(--color-accent);
  display: inline-block;
  margin-block: 20px;
}
</style>
