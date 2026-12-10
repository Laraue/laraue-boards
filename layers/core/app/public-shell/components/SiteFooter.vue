<template>
  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-logo">
        <img
          alt=""
          height="28"
          :src="boardsLogoUrl"
          width="28" />
        Laraue Boards
      </div>
      <a
        class="footer-badge"
        :href="productHuntUrl"
        rel="noopener"
        target="_blank">
        <img
          alt="Laraue Boards on Product Hunt"
          height="54"
          loading="lazy"
          :src="productHuntBadgeUrl"
          width="250" />
      </a>
      <ul class="footer-links">
        <li>
          <NuxtLink :to="docsHref">{{ t('documentation') }}</NuxtLink>
        </li>
        <li>
          <a :href="`mailto:${sellerDetails.email}`">{{ t('support') }}</a>
        </li>
        <li>
          <a
            :href="githubRepositoryUrl"
            rel="noopener"
            target="_blank">
            GitHub
          </a>
        </li>
        <li>
          <a
            :href="telegramBotUrl"
            rel="noopener"
            target="_blank">
            @msgboard_bot
          </a>
        </li>
        <li>
          <NuxtLink :to="localePath('compare-linear', locale)">{{ t('compare_linear') }}</NuxtLink>
        </li>
        <li>
          <NuxtLink :to="localePath('compare-trello', locale)">{{ t('compare_trello') }}</NuxtLink>
        </li>
        <li>
          <NuxtLink :to="termsHref">{{ t('footer_terms') }}</NuxtLink>
        </li>
        <li>
          <NuxtLink :to="refundHref">{{ t('footer_refunds') }}</NuxtLink>
        </li>
        <li>
          <a :href="privacyUrl">{{ t('footer_privacy') }}</a>
        </li>
      </ul>
    </div>
    <div class="footer-bottom">
      <p>{{ sellerDetails.name[locale] }}, {{ sellerDetails.status[locale] }}</p>
      <p>{{ t('registration_number') }}: {{ sellerDetails.registrationNumber }}</p>
      <p>{{ sellerDetails.address[locale] }}</p>
      <p>
        <a :href="`mailto:${sellerDetails.email}`">{{ sellerDetails.email }}</a>
      </p>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { NuxtLink } from '#components'
import { useLocalePath } from '#imports'
import { useTelegramSignUpUrl } from '#layers/core/app/analytics/signUpSourceUrls/useTelegramSignUpUrl'
import { boardsLogoUrl } from '#layers/core/app/branding/brandIcons'
import {
  githubRepositoryUrl,
  laraueWebsiteUrl,
  productHuntBadgeUrl,
  productHuntUrl,
} from '#layers/core/app/constants/links'
import { sellerDetails } from '#layers/core/app/constants/sellerDetails'
import { useI18n } from '#layers/core/app/i18n/useI18n'

const telegramBotUrl = useTelegramSignUpUrl()

const { locale, t } = useI18n({
  en: {
    compare_linear: 'Boards vs Linear',
    compare_trello: 'Boards vs Trello',
    documentation: 'Documentation',
    footer_privacy: 'Privacy policy',
    footer_refunds: 'Refund policy',
    footer_terms: 'Public offer',
    registration_number: 'Registration number',
    support: 'Support',
  },
  ru: {
    compare_linear: 'Boards и Linear',
    compare_trello: 'Boards и Trello',
    documentation: 'Документация',
    footer_privacy: 'Политика конфиденциальности',
    footer_refunds: 'Условия возврата',
    footer_terms: 'Публичная оферта',
    registration_number: 'Регистрационный номер',
    support: 'Поддержка',
  },
})

const localePath = useLocalePath()
const docsHref = computed(() =>
  localePath({ name: 'documentation-path', params: { path: [] } }, locale.value),
)
const privacyUrl = computed(() => laraueWebsiteUrl(locale.value, '/privacy'))
const termsHref = computed(() => localePath('terms', locale.value))
const refundHref = computed(() => localePath('refund-policy', locale.value))
</script>

<style scoped>
.footer {
  background: var(--color-surface);
  border-top: 1px solid var(--color-divider);
  color: var(--color-muted);
  padding: 60px 24px 40px;
}

.footer-inner {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  justify-content: space-between;
  margin: 0 auto 32px;
  /* The same width as the header and the docs' content (1360px with 24px of padding). */
  max-width: 1312px;
}

.footer-logo {
  align-items: center;
  color: var(--color-text);
  display: flex;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  gap: 10px;
}

.footer-logo img {
  border-radius: var(--radius-control);
}

.footer-badge {
  display: flex;
}

.footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 28px;
}

.footer-links a {
  color: var(--color-muted);
  font-size: var(--font-size-body);
  text-decoration: none;
  transition: color var(--duration-base);
}

.footer-links a:hover {
  color: var(--color-text);
}

.footer-bottom a {
  color: var(--color-muted);
  text-decoration: none;
}

.footer-bottom a:hover {
  color: var(--color-text);
}

.footer-bottom {
  border-top: 1px solid var(--color-divider);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--font-size-small);
  gap: 8px 24px;
  justify-content: space-between;
  margin: 0 auto;
  max-width: 1312px;
  padding-top: 24px;
}

@media (width <= 720px) {
  .footer {
    padding: 40px 22px;
  }
}
</style>
