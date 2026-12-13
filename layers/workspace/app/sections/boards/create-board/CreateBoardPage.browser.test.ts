import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { createOrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

import type { CreateBoardPageDeps } from './CreateBoardPage.deps'
import CreateBoardPage from './CreateBoardPage.vue'

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (
  create: CreateBoardPageDeps['create'],
  onCreated: (boardId: string) => void,
  searchBoards: CreateBoardPageDeps['searchBoards'] = async () => ({
    boards: [],
    hasNextPage: false,
  }),
) => {
  currentWrapper = await mountSuspended(CreateBoardPage, {
    attachTo: document.body,
    props: {
      deps: {
        create,
        getSpace: () => ({ color: '#4774d4', icon: 'Stack', name: 'Product' }),
        searchBoards,
      },
      onCreated,
      organizationRoutes: createOrganizationRoutes('acme-ab12'),
      spaceKey: 'product-AB12',
    },
    route: '/organizations/acme-ab12/spaces/product-AB12/boards/new',
  })
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('copies statuses into the editor before creating', async () => {
  const create = vi.fn<CreateBoardPageDeps['create']>(async () => '12')

  const searchBoards = vi.fn<CreateBoardPageDeps['searchBoards']>(
    async ({ page: pageNumber, search }) => ({
      boards:
        !search || (pageNumber === 2 && search === 'Dev')
          ? [
              {
                id: '7',
                name: 'Development',
                spaceName: 'Product',
                statuses: [{ category: 'Created', color: '#111111', name: 'To do' }],
              },
            ]
          : [],
      hasNextPage: pageNumber === 1 && search === 'Dev',
    }),
  )
  await mount(create, vi.fn(), searchBoards)
  await page.getByRole('textbox', { exact: true, name: 'Name' }).fill('Roadmap')
  await page.getByRole('button', { name: 'Manage statuses' }).click()
  await page.getByRole('menuitem', { name: 'Copy from another board' }).click()
  await expect.element(page.getByRole('button', { name: /Development.*Product/ })).toBeVisible()
  expect(searchBoards).toHaveBeenCalledTimes(1)
  await page.getByRole('searchbox', { name: 'Search boards across spaces' }).fill('Dev')
  await page.getByRole('button', { name: 'Next page' }).click()
  await page.getByRole('button', { name: /Development.*Product/ }).click()
  await expect
    .element(page.getByRole('dialog', { name: 'Copy from another board' }))
    .not.toBeInTheDocument()
  await page.getByLabelText('Status name').fill('Ready')
  await page.getByRole('combobox', { name: 'Status category' }).click()
  await page.getByRole('option', { exact: true, name: 'In progress' }).click()
  await page.getByRole('button', { name: 'Create board' }).click()

  expect(create).toHaveBeenCalledWith({
    color: '#4774d4',
    name: 'Roadmap',
    spaceKey: 'product-AB12',
    statuses: [{ category: 'InProgress', color: '#111111', name: 'Ready' }],
  })
})

it('starts added statuses as not started, then in progress', async () => {
  const create = vi.fn<CreateBoardPageDeps['create']>(async () => '12')

  await mount(create, vi.fn())
  await page.getByRole('textbox', { exact: true, name: 'Name' }).fill('Roadmap')
  await page.getByRole('button', { name: 'Manage statuses' }).click()
  await page.getByRole('menuitem', { name: 'Clear all statuses' }).click()
  await page.getByRole('button', { name: 'Add status' }).click()
  await page.getByRole('button', { name: 'Add status' }).click()
  await page.getByLabelText('Status name').first().fill('To do')
  await page.getByLabelText('Status name').last().fill('Doing')
  await page.getByRole('button', { name: 'Create board' }).click()

  expect(create).toHaveBeenCalledWith(
    expect.objectContaining({
      statuses: [
        { category: 'Created', color: '#98a2b3', name: 'To do' },
        { category: 'InProgress', color: '#4774d4', name: 'Doing' },
      ],
    }),
  )
})

it('creates a board from the entered name', async () => {
  const create = vi.fn<CreateBoardPageDeps['create']>(async () => '12')
  const onCreated = vi.fn<(boardId: string) => void>()

  await mount(create, onCreated)
  await page.getByRole('button', { name: 'Manage statuses' }).click()
  await expect
    .element(page.getByRole('menuitem', { name: 'Copy from another board' }))
    .not.toBeInTheDocument()
  await expect
    .element(page.getByRole('menuitem', { name: 'Restore defaults' }))
    .not.toBeInTheDocument()
  await page.getByRole('menuitem', { name: 'Clear all statuses' }).click()
  await page.getByRole('button', { name: 'Manage statuses' }).click()
  await expect
    .element(page.getByRole('menuitem', { name: 'Clear all statuses' }))
    .not.toBeInTheDocument()
  await page.getByRole('menuitem', { name: 'Restore defaults' }).click()
  await page.getByRole('textbox', { exact: true, name: 'Name' }).fill('Roadmap')
  await page.getByRole('button', { name: 'Create board' }).click()

  expect(create).toHaveBeenCalledWith({
    color: '#4774d4',
    name: 'Roadmap',
    spaceKey: 'product-AB12',
    statuses: [
      { category: 'Created', color: '#98a2b3', name: 'To Do' },
      { category: 'InProgress', color: '#4774d4', name: 'In Progress' },
      { category: 'Review', color: '#8a5fc1', name: 'Review' },
      { category: 'Completed', color: '#489c61', name: 'Done' },
    ],
  })
  expect(onCreated).toHaveBeenCalledWith('12')
})

it('hides copying when a failed availability lookup recovers with no boards', async () => {
  const searchBoards = vi
    .fn<CreateBoardPageDeps['searchBoards']>()
    .mockRejectedValueOnce(new Error('Could not load boards'))
    .mockResolvedValue({ boards: [], hasNextPage: false })
  const create = vi.fn<CreateBoardPageDeps['create']>(async () => '12')
  await mount(create, vi.fn(), searchBoards)

  const actions = page.getByRole('button', { name: 'Manage statuses' })
  const copy = page.getByRole('menuitem', { name: 'Copy from another board' })
  await actions.click()
  await copy.click()
  await expect.element(page.getByText('No matching boards.')).toBeVisible()
  await page.getByRole('button', { exact: true, name: 'Close' }).click()
  await actions.click()
  await expect.element(copy).not.toBeInTheDocument()
})
