import { assert, test } from 'vitest'

import { createTestApiClient } from '#infrastructure/api/testApiClient'

import { createOrganizationPickerPageDeps } from './OrganizationPickerPage.deps.impl'

const createClient = (onboardingBoard: null | { id: number; spaceKey: string }) =>
  createTestApiClient((_request, path) => {
    switch (path) {
      case '/api/organizations/login':
        return new Response('token')
      case '/api/organizations/current':
        return { id: 1, name: 'Ada', onboardingBoard }
      default:
        return new Response(null, { status: 404 })
    }
  })

test('enters the organization on its Getting started board while it has one', async () => {
  const { client, paths } = createClient({ id: 7, spaceKey: 'TSK' })

  const entry = await createOrganizationPickerPageDeps(client).select({ organizationId: '1' })

  assert.deepEqual(entry, { onboardingBoard: { boardId: '7', spaceKey: 'TSK' } })
  // The board is asked for once the session is in the organization.
  assert.deepEqual(paths(), ['/api/organizations/login', '/api/organizations/current'])
})

test('enters the organization without a board once the hints are done', async () => {
  const { client } = createClient(null)

  const entry = await createOrganizationPickerPageDeps(client).select({ organizationId: '1' })

  assert.deepEqual(entry, {})
})
