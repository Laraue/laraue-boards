<template>
  <header
    class="header"
    :class="{ landing }">
    <div class="header-inner">
      <BrandLogo :to="homePath" />
      <nav
        :aria-label="t('nav_label')"
        class="nav">
        <NuxtLink :to="`${homePath}#features`">
          {{ t(landing ? 'product' : 'nav_features') }}
        </NuxtLink>
        <NuxtLink :to="`${homePath}#pricing`">{{ t('nav_pricing') }}</NuxtLink>
        <NuxtLink
          v-if="!landing"
          :to="`${homePath}#faq`">
          {{ t('nav_faq') }}
        </NuxtLink>
        <NuxtLink :to="docsHref">{{ t(landing ? 'docs' : 'documentation') }}</NuxtLink>
      </nav>
      <div class="actions">
        <BaseIconButton
          v-for="language in availableLocales"
          :key="language.code"
          :hreflang="language.code"
          :label="language.code.toUpperCase()"
          :to="languagePath(language.code)">
          {{ language.code.toUpperCase() }}
        </BaseIconButton>
        <BaseIconButton
          :label="t('theme_toggle')"
          @click="toggleTheme">
          <IconSun v-if="theme === 'dark'" />
          <IconMoon v-else />
        </BaseIconButton>
        <NuxtLink
          class="open-app"
          to="/organizations">
          {{ t('open_app') }}
        </NuxtLink>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { IconMoon, IconSun } from '@tabler/icons-vue'
import { computed } from 'vue'

import { NuxtLink } from '#components'
import { useLocalePath, useSwitchLocalePath } from '#imports'
import BrandLogo from '#layers/core/app/branding/BrandLogo.vue'
import { useAvailableLocales, useI18n } from '#layers/core/app/i18n/useI18n'
import type { Locale } from '#layers/core/app/i18n/useI18n'
import { useAppPreferences } from '#layers/core/app/preferences/useAppPreferences'
import BaseIconButton from '#layers/core/app/ui/components/BaseIconButton.vue'

defineProps<{ landing?: boolean }>()

const availableLocales = useAvailableLocales()

const { locale, t } = useI18n({
  en: {
    docs: 'Docs',
    documentation: 'Documentation',
    nav_faq: 'FAQ',
    nav_features: 'Features',
    nav_label: 'Main',
    nav_pricing: 'Pricing',
    open_app: 'Open App',
    product: 'Product',
    theme_toggle: 'Switch theme',
  },
  ru: {
    docs: 'Документы',
    documentation: 'Документация',
    nav_faq: 'Вопросы',
    nav_features: 'Возможности',
    nav_label: 'Основное меню',
    nav_pricing: 'Тарифы',
    open_app: 'Открыть',
    product: 'Продукт',
    theme_toggle: 'Сменить тему',
  },
})

const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
// The same page in another language, without the #section: the server never sees the hash, so a
// link with it would differ between the server's page and the browser's.
const languagePath = (code: Locale): string =>
  (switchLocalePath(code) || localePath('index', code)).split('#')[0] ?? ''
const docsHref = computed(() =>
  localePath({ name: 'documentation-path', params: { path: [] } }, locale.value),
)

const { setTheme, theme } = useAppPreferences()
const toggleTheme = (): void => setTheme(theme.value === 'dark' ? 'light' : 'dark')

const homePath = computed(() => localePath('index', locale.value))
</script>

<style scoped>
.header {
  backdrop-filter: blur(12px);
  background: color-mix(in srgb, var(--color-surface) 85%, transparent);
  border-bottom: 1px solid var(--color-divider);
  left: 0;
  min-height: 49px;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 10;
}

.header-inner {
  align-items: center;
  display: flex;
  gap: 24px;
  margin: 0 auto;
  /* The width of the docs' content. The header has the same width on every page, so it does not
     change size when moving between the landing page and the docs. */
  max-width: 1360px;
  /* The outer header adds its bottom border. */
  min-height: 48px;
  padding: 0 24px;
}

.nav {
  display: flex;
  gap: 24px;
  margin-left: auto;
}

.nav a {
  color: var(--color-muted);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  text-decoration: none;
  transition: color var(--duration-base);
}

.nav a:hover {
  color: var(--color-text);
}

.actions {
  align-items: center;
  display: flex;
  gap: var(--space-1);
}

.open-app {
  align-items: center;
  background: var(--color-action);
  border-radius: var(--radius-control);
  color: #fff;
  display: inline-flex;
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  height: 32px;
  margin-left: var(--space-2);
  padding: 0 var(--space-3);
  text-decoration: none;
  transition: background var(--duration-base);
}

.open-app:hover {
  background: var(--color-action-hover);
}

@media (width <= 860px) {
  .nav {
    display: none;
  }

  .actions {
    margin-left: auto;
  }
}
/* Leaves the logo room to stay on one line on phones. */
@media (width <= 480px) {
  .header-inner {
    gap: var(--space-3);
    padding: 0 var(--space-4);
  }
}
.landing .open-app {
  background: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-text);
}
.landing .open-app:hover {
  background: var(--color-accent-soft);
}
</style>
