import { assert, expect, test } from 'vitest'

import { createTestApiClient } from '#infrastructure/api/testApiClient'
import { COLORS } from '#layers/workspace/app/shared/constants/colors'

import { createDataMovementPageDeps } from './DataMovementPage.deps.impl'

const catalog = () => ({
  attributes: [],
  spaces: [{ color: COLORS.gray, icon: 'Stack' as const, key: 'development', name: 'Development' }],
})

test('maps movable spaces and boards', async () => {
  const { client } = createTestApiClient((_request, path) => {
    if (path.endsWith('/organizations/current')) {
      return { canMassMove: true, id: 1, name: 'Current' }
    }
    return [
      { color: COLORS.amber, id: 20, isDefault: true, name: 'Backlog' },
      { color: COLORS.coral, id: 21, isDefault: false, name: 'Board' },
    ]
  })

  assert.deepEqual(await createDataMovementPageDeps(client, catalog).view({}), {
    currentOrganizationId: '1',
    currentOrganizationName: 'Current',
    spaces: [
      {
        boards: [{ color: COLORS.coral, id: '21', name: 'Board' }],
        color: COLORS.gray,
        icon: 'Stack',
        key: 'development',
        name: 'Development',
      },
    ],
  })
})

test('treats a missing current organization as access denied', async () => {
  const { client } = createTestApiClient(() => new Response(null, { status: 404 }))

  await expect(createDataMovementPageDeps(client, catalog).view({})).rejects.toMatchObject({
    status: 403,
  })
})
