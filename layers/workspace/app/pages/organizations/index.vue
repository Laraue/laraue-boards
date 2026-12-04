<template>
  <OrganizationPickerPage
    :deps="deps"
    :on-selected="onSelected"
    :open-single="route.query['signed-in'] === 'true'" />
</template>

<script setup lang="ts">
import { navigateTo, useRoute } from '#app'
import { definePageMeta } from '#app/composables/pages'
import type { OrganizationEntry } from '#layers/workspace/app/sections/organizations/select-organization/OrganizationPickerPage.deps'
import { createOrganizationPickerPageDeps } from '#layers/workspace/app/sections/organizations/select-organization/OrganizationPickerPage.deps.impl'
import OrganizationPickerPage from '#layers/workspace/app/sections/organizations/select-organization/OrganizationPickerPage.vue'
import { useApiClient } from '#layers/workspace/app/shared/composables/useApiClient'
import { useSignInRedirect } from '#layers/workspace/app/shared/composables/useSignInRedirect'

definePageMeta({ layout: 'account' })
const route = useRoute()
const client = useApiClient({ onUnauthorized: useSignInRedirect() })
const deps = createOrganizationPickerPageDeps(client)
const onSelected = async (organizationKey: string, entry: OrganizationEntry): Promise<void> => {
  const board = entry.onboardingBoard
  await navigateTo(
    board
      ? {
          name: 'organizations-organizationKey-spaces-spaceKey-boardId',
          params: { boardId: board.boardId, organizationKey, spaceKey: board.spaceKey },
        }
      : { name: 'organizations-organizationKey-issues', params: { organizationKey } },
  )
}
</script>
