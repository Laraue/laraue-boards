import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { ApiError } from '#infrastructure/api/request'
import { createOrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

import type { SpacePageData, SpacePageDeps } from './SpacePage.deps'
import SpacePage from './SpacePage.vue'

const pageData: SpacePageData = {
  about: { description: null, links: [] },
  boards: [
    {
      color: '#111',
      createdAt: '2026-01-01T00:00:00Z',
      id: '8',
      issueCount: 2,
      kind: 'backlog',
      name: 'Backlog',
      status: 'New',
      statuses: [],
    },
    {
      color: '#222',
      createdAt: '2026-02-01T00:00:00Z',
      id: '9',
      issueCount: 3,
      kind: 'board',
      name: 'Roadmap',
      status: 'Active',
      statuses: [{ category: 'Created', color: '#333', count: 3, name: 'To do' }],
    },
  ],
  canCreateBoards: true,
  canManage: true,
  color: '#4774d4',
  icon: 'Stack',
  name: 'Product',
}

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (view: SpacePageDeps['view']) => {
  currentWrapper = await mountSuspended(SpacePage, {
    attachTo: document.body,
    props: {
      deps: { view },
      organizationRoutes: createOrganizationRoutes('acme-ab12'),
      spaceKey: 'product',
    },
    route: '/organizations/acme-ab12/spaces/product',
  })
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('shows the space and links to its backlog, board, creation, and settings pages', async () => {
  const view = vi.fn<SpacePageDeps['view']>(async () => pageData)

  await mount(view)

  await expect
    .element(page.getByRole('link', { name: /Backlog/ }))
    .toHaveAttribute('href', '/organizations/acme-ab12/spaces/product/backlog')
  await expect
    .element(page.getByRole('link', { name: /Roadmap/ }))
    .toHaveAttribute('href', '/organizations/acme-ab12/spaces/product/9')
  await expect
    .element(page.getByRole('link', { name: 'Create board' }))
    .toHaveAttribute('href', '/organizations/acme-ab12/spaces/product/boards/new')
  await page.getByRole('button', { name: 'Space actions' }).click()
  await expect.element(page.getByRole('menuitem', { name: 'Space settings' })).toBeInTheDocument()
  await expect
    .element(
      page
        .getByRole('region', { exact: true, name: 'To do' })
        .getByRole('link', { name: 'Add board' }),
    )
    .toHaveAttribute('href', '/organizations/acme-ab12/spaces/product/boards/new')
})

it('hides management actions when the member lacks permission', async () => {
  const view = vi.fn<SpacePageDeps['view']>(async () => ({
    ...pageData,
    canCreateBoards: false,
    canManage: false,
  }))

  await mount(view)

  await expect.element(page.getByRole('button', { name: 'Space actions' })).not.toBeInTheDocument()
  await expect.element(page.getByRole('link', { name: 'Create board' })).not.toBeInTheDocument()
  await expect.element(page.getByRole('link', { name: 'Add board' })).not.toBeInTheDocument()
  await expect.element(page.getByRole('region', { name: 'To do' })).not.toBeInTheDocument()
  await expect
    .element(page.getByRole('menuitem', { name: 'Space settings' }))
    .not.toBeInTheDocument()
})

it('builds links from supplied routes when mounted outside an organization URL', async () => {
  currentWrapper = await mountSuspended(SpacePage, {
    attachTo: document.body,
    props: {
      deps: { view: async () => pageData },
      organizationRoutes: createOrganizationRoutes('explicit-42'),
      spaceKey: 'product',
    },
    route: '/login',
  })

  await expect
    .element(page.getByRole('link', { name: /Roadmap/ }))
    .toHaveAttribute('href', '/organizations/explicit-42/spaces/product/9')
})

it('reloads the space when the failed request is retried', async () => {
  const view = vi
    .fn<SpacePageDeps['view']>()
    .mockRejectedValueOnce(new ApiError(403))
    .mockResolvedValue(pageData)

  await mount(view)
  await page.getByRole('button', { name: 'Try again' }).click()

  await expect.element(page.getByRole('heading', { name: 'Product' })).toBeInTheDocument()
})

it('shows what the space is about from the actions menu for a read-only member', async () => {
  const view = vi.fn<SpacePageDeps['view']>(async () => ({
    ...pageData,
    about: {
      description: 'The **product** tracker.',
      links: [
        {
          description: 'Nuxt web app',
          id: '1',
          url: 'https://github.com/Laraue/laraue-boards',
        },
      ],
    },
    canCreateBoards: false,
    canManage: false,
  }))

  await mount(view)

  await expect.element(page.getByText('The product tracker.')).not.toBeInTheDocument()

  await page.getByRole('button', { name: 'Space actions' }).click()
  await expect.element(page.getByRole('link', { name: 'Create board' })).not.toBeInTheDocument()
  await expect
    .element(page.getByRole('menuitem', { name: 'Space settings' }))
    .not.toBeInTheDocument()
  await page.getByRole('menuitem', { name: 'About this space' }).click()

  await expect.element(page.getByText('The product tracker.')).toBeInTheDocument()
  await expect
    .element(page.getByRole('link', { name: 'Nuxt web app' }))
    .toHaveAttribute('href', 'https://github.com/Laraue/laraue-boards')
})

it('shows nothing about an empty space', async () => {
  await mount(vi.fn<SpacePageDeps['view']>(async () => pageData))

  await expect
    .element(page.getByRole('link', { name: 'Create board' }))
    .toHaveAttribute('href', '/organizations/acme-ab12/spaces/product/boards/new')
  await page.getByRole('button', { name: 'Space actions' }).click()
  await expect
    .element(page.getByRole('menuitem', { name: 'About this space' }))
    .not.toBeInTheDocument()
})

const boardsData: SpacePageData = {
  ...pageData,
  boards: [
    ...pageData.boards,
    {
      color: '#444',
      createdAt: '2026-01-15T00:00:00Z',
      id: '10',
      issueCount: 1,
      kind: 'board',
      name: 'Archive',
      status: 'Done',
      statuses: [],
    },
    {
      color: '#555',
      createdAt: '2026-03-01T00:00:00Z',
      id: '11',
      issueCount: 0,
      kind: 'board',
      name: 'Launch',
      status: 'New',
      statuses: [],
    },
    {
      color: '#666',
      createdAt: '2026-04-01T00:00:00Z',
      id: '12',
      issueCount: 0,
      kind: 'board',
      name: 'Alpha',
      status: 'New',
      statuses: [],
    },
  ],
}

const boardLink = (index: number) =>
  page
    .getByRole('group', { exact: true, name: 'Boards' })
    .getByRole('link', { name: /issues?$/ })
    .nth(index)

it('groups boards by status and sorts within each group', async () => {
  await mount(vi.fn<SpacePageDeps['view']>(async () => boardsData))

  await expect.element(page.getByRole('heading', { name: 'To do 2' })).toBeInTheDocument()
  await expect.element(page.getByRole('heading', { name: 'In progress 1' })).toBeInTheDocument()
  await expect.element(page.getByRole('heading', { name: 'Done 1' })).toBeInTheDocument()
  await expect.element(page.getByRole('link', { name: /Alpha/ })).toBeVisible()
  await expect.element(page.getByRole('link', { name: /Archive/ })).not.toBeInTheDocument()
  await page.getByRole('button', { name: 'To do 2' }).click()
  await expect.element(page.getByRole('link', { name: /Alpha/ })).not.toBeInTheDocument()
  await page.getByRole('button', { name: 'To do 2' }).click()
  await page.getByRole('button', { name: 'Done 1' }).click()
  await expect
    .element(
      page.getByRole('region', { exact: true, name: 'To do' }).getByRole('link', { name: /Alpha/ }),
    )
    .toHaveTextContent('Alpha')
  await expect
    .element(page.getByRole('region', { exact: true, name: 'In progress' }).getByRole('link'))
    .toHaveTextContent('Roadmap')
  await expect
    .element(page.getByRole('region', { exact: true, name: 'Done' }).getByRole('link'))
    .toHaveTextContent('Archive')
  await expect.element(boardLink(0)).toHaveAttribute('draggable', 'false')
  await page.getByRole('button', { name: 'How board statuses work' }).click()
  await expect
    .element(page.getByText(/A board’s status is calculated automatically from its issues:/))
    .toBeInTheDocument()
  await page.getByRole('button', { name: 'How board statuses work' }).click()
  await expect.element(boardLink(1)).toHaveTextContent('Alpha')
  await expect.element(boardLink(2)).toHaveTextContent('Launch')
  await expect.element(boardLink(0)).toHaveTextContent('Roadmap')
  await expect.element(boardLink(3)).toHaveTextContent('Archive')

  await page.getByRole('combobox', { name: 'Sort by' }).click()
  await page.getByRole('option', { name: 'Name' }).click()

  await expect.element(boardLink(1)).toHaveTextContent('Alpha')
  await expect.element(boardLink(2)).toHaveTextContent('Launch')
  await expect.element(boardLink(0)).toHaveTextContent('Roadmap')

  await page.getByRole('combobox', { name: 'Sort by' }).click()
  await page.getByRole('option', { name: 'Oldest first' }).click()

  await expect.element(boardLink(1)).toHaveTextContent('Launch')
  await expect.element(boardLink(2)).toHaveTextContent('Alpha')
})

it('shows the empty state when the space has no regular boards', async () => {
  await mount(
    vi.fn<SpacePageDeps['view']>(async () => ({
      ...pageData,
      boards: pageData.boards.filter((board) => board.kind === 'backlog'),
    })),
  )

  await expect.element(page.getByText('No boards yet')).toBeInTheDocument()
  await expect.element(page.getByRole('link', { name: 'Add board' })).toBeInTheDocument()
  await expect.element(page.getByRole('region', { name: 'In progress' })).not.toBeInTheDocument()
  await expect.element(page.getByRole('link', { name: /Backlog/ })).toBeInTheDocument()
})

it('keeps the empty To do heading for creation without offering to expand it', async () => {
  await mount(vi.fn<SpacePageDeps['view']>(async () => pageData))

  await expect.element(page.getByRole('heading', { name: 'To do 0' })).toBeInTheDocument()
  await expect.element(page.getByRole('region', { name: 'Done' })).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'To do 0' })).not.toBeInTheDocument()
  await expect
    .element(
      page
        .getByRole('group', { exact: true, name: 'Boards' })
        .getByRole('link', { name: /Backlog/ }),
    )
    .not.toBeInTheDocument()
})
