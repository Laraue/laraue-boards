<template>
  <IssuesPage
    :deps="deps"
    :on-update-query="onUpdateQuery"
    :organization-key="organizationKey"
    :organization-routes="organizationRoutes"
    :route-query="route.query"
    :waiting-for-access="waitingForAccess" />
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import type { LocationQueryRaw } from 'vue-router'

import { refreshNuxtData, useRoute, useRouter } from '#app'
import { createIssuesPageDeps } from '#layers/workspace/app/sections/issues/issues/IssuesPage.deps.impl'
import IssuesPage from '#layers/workspace/app/sections/issues/issues/IssuesPage.vue'
import { useApiClient } from '#layers/workspace/app/shared/composables/useApiClient'
import { useOrganizationRoutes } from '#layers/workspace/app/shared/composables/useOrganizationRoutes'
import { useSignInRedirect } from '#layers/workspace/app/shared/composables/useSignInRedirect'
import {
  refreshAppLayoutData,
  useAppLayoutData,
  useOrganizationCatalog,
} from '#layers/workspace/app/shells/organization/useAppLayoutData'

const route = useRoute('organizations-organizationKey-issues')
const organizationKey = computed(() => String(route.params.organizationKey))
const router = useRouter()
const client = useApiClient({ onUnauthorized: useSignInRedirect() })
const deps = createIssuesPageDeps(client, useOrganizationCatalog())
const onUpdateQuery = async (query: LocationQueryRaw): Promise<void> => {
  await router.replace({ query })
}

const organizationRoutes = useOrganizationRoutes()

// A member who joined has no space until an admin gives them access (BRD-398). Checking again
// reloads the layout; once a space shows, the page's issues reload too, since they were loaded
// with no spaces.
const layout = useAppLayoutData()
const state = reactive({ checking: false })
const checkAgain = async (): Promise<void> => {
  state.checking = true
  try {
    await refreshAppLayoutData()
    if (layout.value?.spaces.length) {
      await refreshNuxtData()
    }
  } finally {
    state.checking = false
  }
}
const waitingForAccess = computed(() => {
  const current = layout.value
  return current && current.spaces.length === 0 && !current.organization.canCreateSpaces
    ? {
        checking: state.checking,
        onCheckAgain: checkAgain,
        organizationName: current.organization.name,
      }
    : undefined
})
</script>
