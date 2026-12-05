<template>
  <JoinOrganizationPage
    :code="code"
    :deps="deps"
    :google-client-id="config.public.googleClientId"
    :on-joined="onJoined"
    :telegram-bot-id="String(config.public.telegramBotId)" />
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { clearNuxtData, navigateTo, useRoute, useRuntimeConfig } from '#app'
import { definePageMeta } from '#app/composables/pages'
import { readSignUpSourceUrls } from '#layers/core/app/analytics/signUpSourceUrls/signUpSourceUrls'
import { createJoinOrganizationPageDeps } from '#layers/workspace/app/sections/organizations/join-organization/JoinOrganizationPage.deps.impl'
import JoinOrganizationPage from '#layers/workspace/app/sections/organizations/join-organization/JoinOrganizationPage.vue'
import { useApiClient } from '#layers/workspace/app/shared/composables/useApiClient'

definePageMeta({ layout: 'public' })

const route = useRoute('join-code')
const config = useRuntimeConfig()
const code = computed(() => String(route.params.code))
const client = useApiClient({})
const deps = createJoinOrganizationPageDeps(client, readSignUpSourceUrls)

// Straight into the organization the invite was for (BRD-398), not the picker.
const onJoined = async (organizationKey: string): Promise<void> => {
  clearNuxtData()
  await navigateTo({
    name: 'organizations-organizationKey-issues',
    params: { organizationKey },
  })
}
</script>
