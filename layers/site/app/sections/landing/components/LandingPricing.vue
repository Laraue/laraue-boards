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
        <!-- The call to action and the terms that come with it, right under the plans they are about.
             The period is an element of its own: Vue drops the line break between two elements, but not one
             before plain text, which would show as a space before the period. -->
        <div class="pricing-footer">
          <LandingActionButton
            link="/organizations"
            :title="t('price_cta')"
            type="start" />
          <p class="pricing-terms">
            {{ t('terms_note') }}
            <NuxtLink :to="localePath('terms', locale)">{{ t('terms_link') }}</NuxtLink>
            <span>.</span>
          </p>
        </div>
      </div>
      <!-- What the plans don't say on their own: what tokens pay for, and how to get more storage. One strip
           split by a hairline, like the platforms: two ways to get more than the plan includes. -->
      <div class="pricing-group">
        <h3 class="extras-title">{{ t('extras_label') }}</h3>
        <p class="pricing-group-note">{{ t('extras_note') }}</p>
        <div class="extras">
          <article class="extra">
            <header class="extra-head">
              <div class="extra-icon"><LandingIcon name="sparkle" /></div>
              <div>
                <h4 class="extra-name">{{ t('tokens_title') }}</h4>
                <p class="extra-tag">{{ t('tokens_tag') }}</p>
              </div>
            </header>
            <p class="extra-desc">{{ t('tokens_note') }}</p>
            <dl
              v-if="packRows.length"
              class="extra-prices">
              <div
                v-for="row in packRows"
                :key="row.label">
                <dt>{{ row.label }}</dt>
                <dd>
                  <strong>{{ row.price }}</strong>
                  <span>{{ row.meta }}</span>
                </dd>
              </div>
            </dl>
            <a
              class="extra-link"
              :href="tokensDocsHref">
              {{ t('tokens_link') }}
              <IconArrowRight stroke="2" />
            </a>
          </article>
          <article
            v-if="storageRows.length"
            class="extra">
            <header class="extra-head">
              <div class="extra-icon"><LandingIcon name="database" /></div>
              <div>
                <h4 class="extra-name">{{ t('storage_title') }}</h4>
                <p class="extra-tag">{{ t('storage_tag') }}</p>
              </div>
            </header>
            <p class="extra-desc">{{ t('storage_note') }}</p>
            <dl class="extra-prices">
              <div
                v-for="row in storageRows"
                :key="row.label">
                <dt>{{ row.label }}</dt>
                <dd>
                  <strong>{{ row.price }}</strong>
                  <span>{{ row.meta }}</span>
                </dd>
              </div>
            </dl>
            <a
              class="extra-link"
              :href="storageDocsHref">
              {{ t('storage_link') }}
              <IconArrowRight stroke="2" />
            </a>
          </article>
        </div>
      </div>
    </template>
  </LandingSection>
</template>

<script setup lang="ts">
import { IconArrowRight } from '@tabler/icons-vue'
import { computed, ref } from 'vue'

import { useRuntimeConfig } from '#app'
import { NuxtLink } from '#components'
import { useLocalePath } from '#imports'
import { useI18n } from '#layers/core/app/i18n/useI18n'

import type { LandingTariff, LandingTariffs, LandingTokenPack } from '../LandingPage.deps'
import LandingActionButton from './LandingActionButton.vue'
import LandingIcon from './LandingIcon.vue'
import LandingSection from './LandingSection.vue'

const props = defineProps<{
  tariffs: LandingTariffs | undefined
  tokenPacks: LandingTokenPack[] | undefined
}>()

type PriceRow = { label: string; meta: string; price: string }

const paymentsAvailable = Boolean(useRuntimeConfig().public.paddleClientToken)
const { locale, t } = useI18n({
  en: {
    billing_label_forever: 'forever',
    billing_label_month: 'month',
    billing_label_n_months: 'every {count} months',
    extras_label: 'Tokens and storage',
    extras_note:
      'What every plan comes with beyond its limits: tokens for the AI features and space for the files you attach.',
    feature_tokens: '{count} tokens included',
    feature_tokens_monthly: '{count} tokens / month',
    feature_tokens_monthly_org: '{count} tokens / month for the whole organization',
    feature_tokens_per_seat: '{count} tokens per seat',
    feature_unlimited_orgs: 'Unlimited team organizations',
    issues: 'Issues per month',
    load_error: "Couldn't load pricing right now — please try again later.",
    organizations: 'Included team organizations',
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
    storage_addon_period: 'per month',
    storage_link: 'How storage works',
    storage_note:
      'Files you attach count toward your plan’s storage. A paid plan can get more, paid together with it every month:',
    storage_tag: 'with a paid plan',
    storage_title: 'Extra storage',
    team_label: 'For teams',
    team_pricing_note:
      'Paid plans are priced per seat, and their included tokens are per seat, combined across your whole team. The Free plan is per organization.',
    terms_link: 'public offer',
    terms_note: 'Prices are in USD before applicable taxes. Paying for a plan means you accept the',
    token_pack: '{count} tokens',
    token_pack_forever: 'no expiry',
    token_pack_valid: 'valid for {months} mo.',
    tokens_link: 'How tokens work',
    tokens_note:
      'Tokens pay for the AI features: /aisave in Telegram and the AI in the web app. Packs are one-time purchases used after your plan’s tokens.',
    tokens_tag: 'one-time packs',
    tokens_title: 'AI tokens',
  },
  ru: {
    billing_label_forever: 'навсегда',
    billing_label_month: 'месяц',
    billing_label_n_months: 'раз в {count} мес.',
    extras_label: 'Токены и место',
    extras_note: 'Что ещё входит в каждый тариф: токены для функций ИИ и место для файлов.',
    feature_tokens: '{count} токенов в тарифе',
    feature_tokens_monthly: '{count} токенов в месяц',
    feature_tokens_monthly_org: '{count} токенов в месяц на всю организацию',
    feature_tokens_per_seat: '{count} токенов за каждое место',
    feature_unlimited_orgs: 'Командных организаций — без ограничений',
    issues: 'Задач в месяц',
    load_error: 'Не удалось загрузить тарифы — попробуйте позже.',
    organizations: 'Командные организации',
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
    storage_addon_period: 'в месяц',
    storage_link: 'Как хранятся файлы',
    storage_note:
      'Прикреплённые файлы занимают место тарифа. К платному тарифу можно докупить место, оно оплачивается вместе с тарифом каждый месяц:',
    storage_tag: 'к платному тарифу',
    storage_title: 'Дополнительное место',
    team_label: 'Для команд',
    team_pricing_note:
      'Платные тарифы оплачиваются за каждое место, токены указаны на одно место и складываются для всей команды. Бесплатный тариф действует на всю организацию.',
    terms_link: 'публичной офертой',
    terms_note:
      'Цены указаны в долларах США без учёта налогов. Оплата тарифа означает, что вы согласны с',
    token_pack: '{count} токенов',
    token_pack_forever: 'без срока действия',
    token_pack_valid: 'действует {months} мес.',
    tokens_link: 'Как работают токены',
    tokens_note:
      'Токены расходуют функции ИИ: /aisave в Telegram и ИИ в веб-приложении. Пакеты покупаются разово и расходуются после токенов тарифа.',
    tokens_tag: 'разовые пакеты',
    tokens_title: 'Токены ИИ',
  },
})
const localePath = useLocalePath()
// One row per pack: "50,000 tokens · $5 · no expiry".
const packRows = computed<PriceRow[]>(
  () =>
    props.tokenPacks?.map((pack) => ({
      label: t('token_pack', { count: pack.tokens.toLocaleString(locale.value) }),
      meta:
        pack.expirationMonths === null
          ? t('token_pack_forever')
          : t('token_pack_valid', { months: pack.expirationMonths }),
      price: pack.formattedPrice,
    })) ?? [],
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

// One row per add-on: "+10 GB · $1 · per month".
const storageRows = computed<PriceRow[]>(() =>
  (props.tariffs?.storageAddons ?? []).map((addon) => ({
    label: `+${formatStorage(addon.storageMegabytes)}`,
    meta: t('storage_addon_period'),
    price: addon.formattedPrice,
  })),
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

/* The plans and what comes on top of them are two different answers, so a hairline across the section
   divides them instead of one running into the other. */
.pricing-group + .pricing-group {
  border-top: 1px solid var(--color-divider);
  margin-top: clamp(48px, 6vw, 72px);
  padding-top: clamp(48px, 6vw, 72px);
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

.pricing-footer {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 16px 28px;
  margin-top: 28px;
}

.pricing-terms {
  color: var(--color-muted);
  flex: 1 1 320px;
  font-size: var(--font-size-sm);
  line-height: 1.6;
  max-width: 60ch;
}

.pricing-terms a {
  color: var(--color-accent);
}

.extras-title {
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-semibold);
  letter-spacing: -0.015em;
  line-height: var(--line-height-heading);
  margin-bottom: 8px;
}

.extras {
  /* One strip split by a hairline, the way the platforms are: two ways to get more than the plan has. */
  background: var(--color-border-surface);
  border: 1px solid var(--color-border-surface);
  border-radius: 20px;
  display: grid;
  gap: 1px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
  overflow: hidden;
}

.extra {
  background: var(--color-surface);
  display: flex;
  flex-direction: column;
  padding: 36px;
}

.extra-head {
  align-items: center;
  display: flex;
  gap: 14px;
  margin-bottom: 20px;
}

.extra-icon {
  align-items: center;
  background: var(--color-accent-soft);
  border-radius: 12px;
  color: var(--color-accent);
  display: flex;
  flex-shrink: 0;
  height: 48px;
  justify-content: center;
  width: 48px;
}

.extra-icon :deep(.landing-icon) {
  height: 24px;
  width: 24px;
}

.extra-name {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-semibold);
  letter-spacing: -0.01em;
}

.extra-tag {
  color: var(--color-muted);
  font-family: var(--font-family-mono);
  font-size: var(--font-size-sm);
  margin-top: 2px;
}

.extra-desc {
  color: var(--color-muted);
  font-size: var(--font-size-lg);
  line-height: 1.6;
  margin-bottom: 24px;
  max-width: 52ch;
}

/* A price list rather than cards: what you get on the left, what it costs on the right. */
.extra-prices {
  border-top: 1px solid var(--color-divider);
  margin-bottom: 24px;
}

.extra-prices div {
  align-items: baseline;
  border-bottom: 1px solid var(--color-divider);
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  justify-content: space-between;
  padding: 14px 0;
}

.extra-prices dt {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
}

.extra-prices dd {
  align-items: baseline;
  display: flex;
  gap: 10px;
}

.extra-prices strong {
  font-size: var(--font-size-md);
  font-variant-numeric: tabular-nums;
  font-weight: var(--font-weight-semibold);
}

.extra-prices span {
  color: var(--color-muted);
  font-family: var(--font-family-mono);
  font-size: var(--font-size-sm);
}

.extra-link {
  align-items: center;
  align-self: flex-start;
  color: var(--color-accent);
  display: inline-flex;
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  gap: 6px;
  margin-top: auto;
  min-height: var(--control-height);
  text-decoration: none;
}

.extra-link svg {
  height: 16px;
  transition: transform var(--duration-base);
  width: 16px;
}

.extra-link:hover {
  color: var(--color-accent-hover);
}

.extra-link:hover svg {
  transform: translateX(3px);
}

@media (width <= 560px) {
  .extra {
    padding: 24px;
  }
}
</style>
