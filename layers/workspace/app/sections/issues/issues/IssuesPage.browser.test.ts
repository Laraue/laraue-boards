import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import type { LocationQuery, LocationQueryRaw } from 'vue-router'

import { ApiError } from '#infrastructure/api/request'
import type { BoardSelectDeps } from '#layers/workspace/app/shared/components/BoardSelect/BoardSelect.deps'
import type { MoveIssuesDialogDeps } from '#layers/workspace/app/shared/components/IssueList/components/move-issues-dialog/MoveIssuesDialog.deps'
import type { IssueListItem } from '#layers/workspace/app/shared/components/IssueList/IssueList.types'
import type { SpaceSelectDeps } from '#layers/workspace/app/shared/components/SpaceSelect/SpaceSelect.deps'
import type { StatusSelectDeps } from '#layers/workspace/app/shared/components/StatusSelect/StatusSelect.deps'
import { createOrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

import type { IssuesPageData, IssuesPageDeps } from './IssuesPage.deps'
import IssuesPage from './IssuesPage.vue'

const issueOf = (issueKey: string, title: string): IssueListItem => ({
  assignee: 'Ada',
  assigneeColor: '#111',
  assigneeInitial: 'A',
  blocked: false,
  boardColor: '#222',
  boardName: 'Roadmap',
  canMove: true,
  issueKey,
  spaceColor: '#333',
  spaceName: 'Product',
  status: 'To do',
  statusColor: '#444',
  time: '2026-01-01T10:00:00Z',
  title,
})

const pageData: IssuesPageData = {
  attributes: [{ color: '#fff', icon: 'Tag', id: '3', name: 'Note', type: 'text' }],
  hasNextPage: false,
  issues: [issueOf('ISS-1', 'First issue')],
  spaces: [{ icon: 'Stack', label: 'Product', value: '7' }],
}

const createDeps = (overrides: Partial<IssuesPageDeps> = {}): IssuesPageDeps => ({
  issueList: {
    moveIssuesDialog: {
      boardSelect: {
        loadBoards: vi.fn<BoardSelectDeps['loadBoards']>(async () => []),
      },
      moveIssues: vi.fn<MoveIssuesDialogDeps['moveIssues']>(),
      spaceSelect: {
        loadSpaces: vi.fn<SpaceSelectDeps['loadSpaces']>(async () => []),
      },
      statusSelect: {
        loadStatuses: vi.fn<StatusSelectDeps['loadStatuses']>(async () => []),
      },
    },
  },
  searchIssues: vi.fn<IssuesPageDeps['searchIssues']>(async () => ({
    hasNextPage: false,
    issues: [issueOf('ISS-2', 'Searched issue')],
  })),
  view: vi.fn<IssuesPageDeps['view']>(async () => pageData),
  ...overrides,
})

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (
  deps: IssuesPageDeps,
  onUpdateQuery: (query: LocationQueryRaw) => void = vi.fn<(query: LocationQueryRaw) => void>(),
  routeQuery: LocationQuery = {},
  waitingForAccess?: { checking: boolean; onCheckAgain: () => void; organizationName: string },
) => {
  currentWrapper = await mountSuspended(IssuesPage, {
    attachTo: document.body,
    props: {
      deps,
      onUpdateQuery,
      organizationKey: 'acme-ab12',
      organizationRoutes: createOrganizationRoutes('acme-ab12'),
      routeQuery,
      waitingForAccess,
    },
    route: '/organizations/acme-ab12/issues',
  })
  return currentWrapper
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('loads the issues for the current route query', async () => {
  const view = vi.fn<IssuesPageDeps['view']>(async () => pageData)

  await mount(createDeps({ view }), vi.fn<(query: LocationQueryRaw) => void>(), {
    page: '2',
    search: 'bug',
    space: ['7'],
  })

  await expect.element(page.getByText('First issue')).toBeInTheDocument()
})

it('tells a member who joined to wait for access instead of listing nothing', async () => {
  const onCheckAgain = vi.fn<() => void>()

  await mount(
    createDeps(),
    undefined,
    {},
    { checking: false, onCheckAgain, organizationName: 'Acme' },
  )

  await expect
    .element(page.getByRole('heading', { name: 'You’ve joined Acme' }))
    .toBeInTheDocument()
  // Says what's going on and what to do about it.
  await expect
    .element(
      page.getByText('You don’t have access to any of its spaces yet. Ask an admin of Acme', {
        exact: false,
      }),
    )
    .toBeInTheDocument()
  await expect
    .element(page.getByRole('link', { name: 'Go to my personal organization' }))
    .toHaveAttribute('href', '/organizations')
  await expect.element(page.getByText('First issue')).not.toBeInTheDocument()
  await expect.element(page.getByRole('link', { name: 'Create issue' })).not.toBeInTheDocument()

  await page.getByRole('button', { name: 'Check again' }).click()
  expect(onCheckAgain).toHaveBeenCalledOnce()
})

it('links to the issue creation page only when a space exists', async () => {
  await mount(createDeps())

  await expect
    .element(page.getByRole('link', { name: 'Create issue' }))
    .toHaveAttribute('href', '/organizations/acme-ab12/issues/new')
})

it('hides the issue creation link when there is no space', async () => {
  const view = vi.fn<IssuesPageDeps['view']>(async () => ({ ...pageData, spaces: [] }))

  await mount(createDeps({ view }))

  await expect.element(page.getByRole('link', { name: 'Create issue' })).not.toBeInTheDocument()
})

it('pushes the typed search into the route query and drops the page', async () => {
  const onUpdateQuery = vi.fn<(query: LocationQueryRaw) => void>()

  await mount(createDeps(), onUpdateQuery, { page: '3' })

  await page.getByLabelText('Search issues').fill('bug')

  expect(onUpdateQuery).toHaveBeenLastCalledWith({ search: 'bug' })
})

it('removes the search from the route query when it is cleared', async () => {
  const onUpdateQuery = vi.fn<(query: LocationQueryRaw) => void>()

  await mount(createDeps(), onUpdateQuery, { search: 'bug' })

  await page.getByLabelText('Search issues').fill('')

  expect(onUpdateQuery).toHaveBeenLastCalledWith({})
})

it('searches again when the route query changes and shows the new issues', async () => {
  const searchIssues = vi.fn<IssuesPageDeps['searchIssues']>(async () => ({
    hasNextPage: false,
    issues: [issueOf('ISS-2', 'Searched issue')],
  }))

  await mount(createDeps({ searchIssues }))
  await currentWrapper!.setProps({ routeQuery: { search: 'bug' } })

  await expect.element(page.getByText('Searched issue')).toBeInTheDocument()
  await expect.element(page.getByText('First issue')).not.toBeInTheDocument()
})

it('shows the failure message when searching fails and keeps the previous issues', async () => {
  const searchIssues = vi.fn<IssuesPageDeps['searchIssues']>().mockRejectedValue(new ApiError(403))

  await mount(createDeps({ searchIssues }))
  await currentWrapper!.setProps({ routeQuery: { search: 'bug' } })

  await expect.element(page.getByText('You do not have permission to do this.')).toBeInTheDocument()
  await expect.element(page.getByText('First issue')).toBeInTheDocument()
})

it('reloads the issues when the failed request is retried', async () => {
  const view = vi
    .fn<IssuesPageDeps['view']>()
    .mockRejectedValueOnce(new ApiError(403))
    .mockResolvedValue(pageData)

  await mount(createDeps({ view }))

  await page.getByRole('button', { name: 'Try again' }).click()

  await expect.element(page.getByText('First issue')).toBeInTheDocument()
})

it('shows only active issues when the route names no status', async () => {
  const view = vi.fn<IssuesPageDeps['view']>(async () => pageData)

  await mount(createDeps({ view }))

  expect(view).toHaveBeenCalledWith(
    expect.objectContaining({ statusCategories: ['Created', 'InProgress', 'Review'] }),
  )
  await page.getByRole('button', { name: 'Filters (3)' }).click()
  await page.getByRole('button', { name: /Issue status/ }).click()
  await expect.element(page.getByRole('checkbox', { name: 'Not started' })).toBeChecked()
  await expect.element(page.getByRole('checkbox', { name: 'In review' })).toBeChecked()
  await expect.element(page.getByRole('checkbox', { name: 'Done' })).not.toBeChecked()
})

it('shows issues in every status when the route says any status', async () => {
  const view = vi.fn<IssuesPageDeps['view']>(async () => pageData)

  await mount(createDeps({ view }), vi.fn<(query: LocationQueryRaw) => void>(), { status: 'any' })

  expect(view).toHaveBeenCalledWith(expect.objectContaining({ statusCategories: [] }))
})

it('keeps the cleared status filter in the route and drops the default one', async () => {
  const onUpdateQuery = vi.fn<(query: LocationQueryRaw) => void>()

  await mount(createDeps(), onUpdateQuery)
  await page.getByRole('button', { name: 'Filters (3)' }).click()
  await page.getByRole('button', { name: 'Clear all' }).click()
  expect(onUpdateQuery).toHaveBeenLastCalledWith({ status: 'any' })

  await currentWrapper!.setProps({ routeQuery: { status: 'any' } })
  await page.getByRole('button', { name: /Issue status/ }).click()
  await page.getByRole('checkbox', { name: 'Done' }).click()
  expect(onUpdateQuery).toHaveBeenLastCalledWith({ status: ['Completed'] })

  await currentWrapper!.setProps({ routeQuery: { status: ['Created', 'InProgress'] } })
  await page.getByRole('checkbox', { name: 'In review' }).click()
  expect(onUpdateQuery).toHaveBeenLastCalledWith({})
})
