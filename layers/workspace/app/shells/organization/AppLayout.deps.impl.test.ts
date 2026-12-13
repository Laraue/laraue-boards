import { assert, test } from 'vitest'

import { createTestApiClient } from '#infrastructure/api/testApiClient'

import { createAppLayoutDeps } from './AppLayout.deps.impl'

test('loads the requested organization layout', async () => {
  const { client } = createTestApiClient((_request, path) => {
    switch (path) {
      case '/api/organizations/current':
        return {
          canCreateSpaces: true,
          canManage: true,
          canManageAttributes: true,
          canMassMove: false,
          canViewBilling: true,
          color: '#123',
          id: 1,
          memberProfile: { color: '#456', displayName: 'Ada Lovelace', initials: 'AL' },
          name: 'Acme',
          onboardingBoard: null,
        }
      case '/api/organizations':
        return [
          {
            canUpdate: true,
            id: 1,
            isPersonal: false,
            name: 'Acme',
            slug: 'acme',
            slugPostfix: 'AB12',
          },
        ]
      case '/api/spaces':
        return [{ color: '#789', icon: 'Stack', key: 'DEV', name: 'Development' }]
      case '/api/organizations/attributes':
        return []
      case '/api/billing/tariff':
        return { name: 'Free' }
      default:
        return new Response(null, { status: 404 })
    }
  })

  assert.deepEqual(await createAppLayoutDeps(client).view({ organizationKey: 'acme-AB12' }), {
    data: {
      attributes: [],
      organization: {
        // In the admin page's order, without data movement, which the user has no right to.
        adminSections: ['general', 'permissions', 'attributes', 'transactions'],
        canCreateSpaces: true,
        color: '#123',
        hasGettingStartedBoard: false,
        id: '1',
        initial: 'A',
        isPersonal: false,
        name: 'Acme',
      },
      spaces: [{ color: '#789', icon: 'Stack' as const, key: 'DEV', name: 'Development' }],
      user: { color: '#456', initials: 'AL', name: 'Ada Lovelace', tariffName: 'Free' },
    },
    status: 'success',
  })
})

test('keeps an unauthenticated response distinct from forbidden access', async () => {
  const signedOut = createTestApiClient(() => new Response(null, { status: 401 }))
  const forbidden = createTestApiClient(() => new Response(null, { status: 403 }))

  assert.deepEqual(
    await createAppLayoutDeps(signedOut.client).view({ organizationKey: 'acme-AB12' }),
    {
      problem: { kind: 'signed-out' },
      status: 'problem',
    },
  )
  assert.deepEqual(
    await createAppLayoutDeps(forbidden.client).view({ organizationKey: 'acme-AB12' }),
    {
      problem: { kind: 'no-access' },
      status: 'problem',
    },
  )
})

test('reports a server failure as a failed load rather than a missing organization', async () => {
  const { client } = createTestApiClient(() => new Response(null, { status: 503 }))

  assert.deepEqual(await createAppLayoutDeps(client).view({ organizationKey: 'acme-AB12' }), {
    problem: { code: 503, kind: 'load-failed' },
    status: 'problem',
  })
})

test('selects the organization from the url when only the organization cookie is missing', async () => {
  let organizationSelected = false
  const { client, paths } = createTestApiClient((_request, path) => {
    switch (path) {
      case '/api/organizations/current':
        return organizationSelected
          ? {
              canCreateSpaces: true,
              canManage: true,
              canManageAttributes: true,
              canMassMove: false,
              canViewBilling: true,
              color: '#123',
              id: 1,
              memberProfile: { color: '#456', displayName: 'Ada Lovelace', initials: 'AL' },
              name: 'Acme',
            }
          : new Response(null, { status: 401 })
      case '/api/organizations':
        return [
          {
            canUpdate: true,
            id: 1,
            isPersonal: false,
            name: 'Acme',
            slug: 'acme',
            slugPostfix: 'AB12',
          },
        ]
      case '/api/organizations/login':
        organizationSelected = true
        return new Response('ok')
      case '/api/spaces':
        return []
      case '/api/organizations/attributes':
        return []
      case '/api/billing/tariff':
        return { name: 'Free' }
      default:
        return new Response(null, { status: 404 })
    }
  })

  const result = await createAppLayoutDeps(client).view({ organizationKey: 'acme-AB12' })

  assert.equal(result.status, 'success')
  assert.include(paths(), '/api/organizations/login')
})

test('counts the workspace tour from before the split as seen for each new tour', async () => {
  const { client } = createTestApiClient((_request, path) =>
    path === '/api/user/onboarding/AppLayoutV1' ? { status: 'Completed' } : { status: null },
  )

  const tours = createAppLayoutDeps(client).tours

  assert.equal(await tours.basics.loadStatus(), 'completed')
  assert.equal(await tours.admin.loadStatus(), 'completed')
})

test('shows a new tour to a user who never saw the old one', async () => {
  const { client } = createTestApiClient(() => ({ status: null }))

  assert.isUndefined(await createAppLayoutDeps(client).tours.createSpaces.loadStatus())
})
