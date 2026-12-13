import { assert, test } from 'vitest'

import { createTestApiClient } from '#infrastructure/api/testApiClient'
import { COLORS } from '#layers/workspace/app/shared/constants/colors'

import { createIssuesPageDeps } from './IssuesPage.deps.impl'

const catalog = () => ({
  attributes: [],
  spaces: [{ color: '#333', icon: 'Stack' as const, key: 'product', name: 'Product' }],
})

test('keeps assignees on initial load and paginated search', async () => {
  const assigneeIds = ['00000000-0000-0000-0000-000000000001']
  const { client, requests } = createTestApiClient(() => ({ data: [], hasNextPage: false }))
  const deps = createIssuesPageDeps(client, catalog)
  const input = {
    assigneeIds,
    epicStatuses: [],
    page: 2,
    search: '',
    spaceIds: [],
    statusCategories: [],
  }
  await deps.view({ ...input, attributeQuery: {} })
  await deps.searchIssues({ ...input, filters: [] })
  for (const request of requests) {
    const body = await request.json()
    assert.deepEqual(body.assigneeIds, assigneeIds)
    assert.equal(body.page, 1)
  }
})

const response = () => ({
  data: [
    {
      assignee: 'Ada',
      assigneeColor: '#111',
      assigneeId: 'ada',
      assigneeInitial: 'A',
      attributes: [],
      canEdit: true,
      content: 'Fix search',
      epic: { color: '#222', name: 'Roadmap' },
      epicId: 5,
      isBlocked: true,
      key: 'ISS-1',
      space: { color: '#333', icon: 'Rocket', name: 'Product' },
      spaceKey: 'product',
      status: { category: 'Created', color: '#444', name: 'Todo' },
      statusId: 6,
      time: '2026-01-01T10:00:00Z',
      title: 'Fix search',
    },
    {
      assignee: 'Grace',
      assigneeColor: '#555',
      assigneeId: 'grace',
      assigneeInitial: null,
      attributes: [],
      canEdit: false,
      content: null,
      epic: { color: '#666', name: 'Backlog board' },
      epicId: 8,
      isBlocked: false,
      key: 'ISS-2',
      space: { color: '#777', icon: 'Rocket', name: 'Product' },
      spaceKey: 'product',
      status: null,
      statusId: 9,
      time: '2026-01-02T10:00:00Z',
      title: '',
    },
  ],
  hasNextPage: true,
})

test('loads the initial issues page data in one request', async () => {
  const { client, paths } = createTestApiClient(() => ({ data: [], hasNextPage: false }))

  assert.deepEqual(
    await createIssuesPageDeps(client, catalog).view({
      attributeQuery: {},
      epicStatuses: [],
      page: 1,
      search: '',
      spaceIds: [],
      statusCategories: [],
    }),
    {
      attributes: [],
      hasNextPage: false,
      issues: [],
      spaces: [{ color: '#333', icon: 'Stack', label: 'Product', value: 'product' }],
    },
  )
  // The attributes and spaces come from the layout (BRD-301).
  assert.deepEqual(paths(), ['/api/issues/search'])
})

test('maps searched issues', async () => {
  const { client } = createTestApiClient(response)

  assert.deepEqual(
    await createIssuesPageDeps(client, catalog).searchIssues({
      epicStatuses: [],
      filters: [],
      page: 1,
      search: 'search',
      spaceIds: [],
      statusCategories: [],
    }),
    {
      hasNextPage: true,
      issues: [
        {
          assignee: 'Ada',
          assigneeColor: '#111',
          assigneeId: 'ada',
          assigneeInitial: 'A',
          attributes: [],
          blocked: true,
          boardColor: '#222',
          boardId: '5',
          boardName: 'Roadmap',
          canMove: true,
          issueKey: 'ISS-1',
          spaceColor: '#333',
          spaceIcon: 'Rocket',
          spaceKey: 'product',
          spaceName: 'Product',
          status: 'Todo',
          statusCategory: 'Created',
          statusColor: '#444',
          statusId: '6',
          time: '2026-01-01T10:00:00Z',
          title: 'Fix search',
        },
        {
          assignee: 'Grace',
          assigneeColor: '#555',
          assigneeId: 'grace',
          assigneeInitial: '?',
          attributes: [],
          blocked: false,
          boardColor: '#666',
          boardId: '8',
          boardName: 'Backlog board',
          canMove: false,
          issueKey: 'ISS-2',
          spaceColor: '#777',
          spaceIcon: 'Rocket',
          spaceKey: 'product',
          spaceName: 'Product',
          status: null,
          statusCategory: undefined,
          statusColor: COLORS.gray,
          statusId: '9',
          time: '2026-01-02T10:00:00Z',
          title: '',
        },
      ],
    },
  )
})

test('maps filters, paging and search to the request body', async () => {
  const { client, requests } = createTestApiClient(response)

  await createIssuesPageDeps(client, catalog).searchIssues({
    epicStatuses: ['New', 'Active'],
    filters: [
      { attributeId: '3', searchString: 'urgent', type: 'text' },
      { attributeId: '4', type: 'list', valueIds: ['9'] },
    ],
    page: 2,
    search: 'search',
    spaceIds: ['5'],
    statusCategories: ['Created', 'Review'],
  })

  assert.deepEqual(await requests[0]!.json(), {
    epicStatuses: ['New', 'Active'],
    filters: {
      '3': { $type: 'string', searchString: 'urgent' },
      '4': { $type: 'enum', ids: ['9'] },
    },
    page: 1,
    perPage: 20,
    searchString: 'search',
    sorting: { $type: 'property', direction: 'Descending', property: 'CreatedAt' },
    spaceKeys: ['5'],
    statusCategories: ['Created', 'Review'],
  })
})

test('omits an empty search, space and status filter', async () => {
  const { client, requests } = createTestApiClient(response)

  await createIssuesPageDeps(client, catalog).searchIssues({
    epicStatuses: [],
    filters: [],
    page: 1,
    search: '',
    spaceIds: [],
    statusCategories: [],
  })

  assert.deepEqual(await requests[0]!.json(), {
    filters: {},
    page: 0,
    perPage: 20,
    sorting: { $type: 'property', direction: 'Descending', property: 'CreatedAt' },
  })
})
