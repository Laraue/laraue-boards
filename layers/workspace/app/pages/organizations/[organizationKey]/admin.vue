<template>
  <AppPage>
    <template #header>
      <PageHeader
        :icon="IconSettings"
        :title="t('admin')" />
    </template>
    <BaseSettingsLayout
      :items="tabs"
      :label="t('admin')">
      <NuxtPage />
    </BaseSettingsLayout>
  </AppPage>
</template>

<script setup lang="ts">
import {
  IconArrowsLeftRight,
  IconHistory,
  IconSettings,
  IconShieldCheck,
  IconTags,
} from '@tabler/icons-vue'
import { computed } from 'vue'

import { useRoute } from '#app'
import { NuxtPage } from '#components'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import type { NavTab } from '#layers/core/app/ui/components/BaseNavTabs.types'
import BaseSettingsLayout from '#layers/core/app/ui/components/BaseSettingsLayout.vue'
import AppPage from '#layers/workspace/app/shared/components/AppPage.vue'
import PageHeader from '#layers/workspace/app/shared/components/PageHeader/PageHeader.vue'
import {
  type OrganizationRouteName,
  useOrganizationRoutes,
} from '#layers/workspace/app/shared/composables/useOrganizationRoutes'
import type { AdminSection } from '#layers/workspace/app/shells/organization/AppLayout.deps'
import { useAppLayoutData } from '#layers/workspace/app/shells/organization/useAppLayoutData'

const route = useRoute<OrganizationRouteName>()
const organizationRoutes = useOrganizationRoutes()
const layout = useAppLayoutData()
const organization = computed(() => layout.value?.organization)
const within = (name: OrganizationRouteName) =>
  typeof route.name === 'string' && route.name.startsWith(name)
// A tab per section this user can open (AppLayoutData's adminSections); a new section won't
// compile without one.
const tabs = computed(() => {
  const sectionTabs: Record<AdminSection, NavTab> = {
    attributes: {
      active: within('organizations-organizationKey-admin-attributes'),
      icon: IconTags,
      label: t('attributes'),
      to: organizationRoutes.attributes(),
    },
    dataMovement: {
      active: within('organizations-organizationKey-admin-data-movement'),
      icon: IconArrowsLeftRight,
      label: t('dataMovement'),
      to: organizationRoutes.dataMovement(),
    },
    general: {
      active: route.name === 'organizations-organizationKey-admin',
      icon: IconSettings,
      label: t('general'),
      to: organizationRoutes.admin(),
    },
    permissions: {
      active: within('organizations-organizationKey-admin-permissions'),
      icon: IconShieldCheck,
      label: t('permissions'),
      to: organizationRoutes.permissions(),
    },
    transactions: {
      active: within('organizations-organizationKey-admin-transactions'),
      icon: IconHistory,
      label: t('transactions'),
      to: organizationRoutes.adminTransactions(),
    },
  }
  return (organization.value?.adminSections ?? []).map((section) => sectionTabs[section])
})
const { t } = useI18n({
  en: {
    admin: 'Administration',
    attributes: 'Attributes',
    dataMovement: 'Data movement',
    general: 'General',
    permissions: 'Permissions',
    transactions: 'Transactions',
  },
  ru: {
    admin: 'Администрирование',
    attributes: 'Атрибуты',
    dataMovement: 'Перенос данных',
    general: 'Общие',
    permissions: 'Права доступа',
    transactions: 'Транзакции',
  },
})
</script>
