import type { ApiClient } from '#infrastructure/api/client'
import { request } from '#infrastructure/api/request'
import { getOrganizationKey } from '#layers/workspace/app/shared/utils/organizationKey'

import type { CreateOrganizationPageDeps } from './CreateOrganizationPage.deps'

export const createCreateOrganizationPageDeps = (
  client: ApiClient,
): CreateOrganizationPageDeps => ({
  create: async (input) => {
    const created = await request(client.POST('/api/organizations', { body: input }))
    return { organizationKey: getOrganizationKey(created) }
  },
})
