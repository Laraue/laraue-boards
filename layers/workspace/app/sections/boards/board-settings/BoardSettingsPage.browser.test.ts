import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { createOrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

import type { BoardSettingsPageData, BoardSettingsPageDeps } from './BoardSettingsPage.deps'
import BoardSettingsPage from './BoardSettingsPage.vue'

const board: BoardSettingsPageData = {
  attributeSettings: {
    attributes: [
      { color: '#555', icon: 'Tag', id: '5', isEnabled: true, name: 'Type', showOnCard: true },
    ],
    inherited: {
      attributes: [
        { color: '#555', icon: 'Tag', id: '5', isEnabled: true, name: 'Type', showOnCard: true },
      ],
      source: 'space',
    },
    source: 'space',
  },
  canDelete: true,
  canUpdate: true,
  color: '#4774d4',
  columns: [
    { category: 'Created', color: '#4774d4', id: '1', issueCount: 3, name: 'To do' },
    { category: 'Completed', color: '#d65f63', id: '2', issueCount: 0, name: 'Done' },
  ],
  isDefault: false,
  name: 'Roadmap',
  spaceColor: '#4774d4',
  spaceIcon: 'Stack',
  spaceName: 'Product',
}

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (deps: BoardSettingsPageDeps, onSaved: () => void) => {
  currentWrapper = await mountSuspended(BoardSettingsPage, {
    attachTo: document.body,
    props: {
      boardId: '12',
      deps,
      onDeleted: vi.fn<() => void>(),
      onSaved,
      organizationRoutes: createOrganizationRoutes('acme-ab12'),
      spaceKey: 'product-AB12',
    },
    route: '/organizations/acme-ab12/spaces/product-AB12/12/settings',
  })
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('saves the board name edited by the user', async () => {
  const save = vi.fn<BoardSettingsPageDeps['save']>(async () => {})
  const onSaved = vi.fn<() => void>()

  await mount(
    {
      remove: vi.fn<BoardSettingsPageDeps['remove']>(),
      save,
      view: vi.fn<BoardSettingsPageDeps['view']>(async () => board),
    },
    onSaved,
  )
  await page.getByLabelText('Name', { exact: true }).fill('Planning')
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(save).toHaveBeenCalledWith({
    attributeSettings: null,
    boardId: '12',
    color: '#4774d4',
    columns: board.columns.map(({ category, color, id, name }) => ({ category, color, id, name })),
    name: 'Planning',
  })
  expect(onSaved).toHaveBeenCalledOnce()
})

it('saves a column category picked by the user', async () => {
  const save = vi.fn<BoardSettingsPageDeps['save']>(async () => {})

  await mount(
    {
      remove: vi.fn<BoardSettingsPageDeps['remove']>(),
      save,
      view: vi.fn<BoardSettingsPageDeps['view']>(async () => board),
    },
    vi.fn<() => void>(),
  )
  await page.getByRole('combobox', { name: 'Status category' }).first().click()
  await page.getByRole('option', { exact: true, name: 'In progress' }).click()
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      columns: [
        { category: 'InProgress', color: '#4774d4', id: '1', name: 'To do' },
        { category: 'Completed', color: '#d65f63', id: '2', name: 'Done' },
      ],
    }),
  )
})

it('saves the review category picked by the user', async () => {
  const save = vi.fn<BoardSettingsPageDeps['save']>(async () => {})

  await mount(
    {
      remove: vi.fn<BoardSettingsPageDeps['remove']>(),
      save,
      view: vi.fn<BoardSettingsPageDeps['view']>(async () => board),
    },
    vi.fn<() => void>(),
  )
  await page.getByRole('combobox', { name: 'Status category' }).first().click()
  await page.getByRole('option', { exact: true, name: 'In review' }).click()
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      columns: [
        { category: 'Review', color: '#4774d4', id: '1', name: 'To do' },
        { category: 'Completed', color: '#d65f63', id: '2', name: 'Done' },
      ],
    }),
  )
})

it('reorders columns through keyboard drag and drop before saving', async () => {
  const save = vi.fn<BoardSettingsPageDeps['save']>(async () => {})

  await mount(
    {
      remove: vi.fn<BoardSettingsPageDeps['remove']>(),
      save,
      view: vi.fn<BoardSettingsPageDeps['view']>(async () => board),
    },
    vi.fn<() => void>(),
  )
  const handle = page.getByRole('button', { name: 'Reorder column' }).first()

  await handle.click()
  await userEvent.keyboard('{Space}{ArrowDown}{Space}')
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      columns: [
        { category: 'Completed', color: '#d65f63', id: '2', name: 'Done' },
        { category: 'Created', color: '#4774d4', id: '1', name: 'To do' },
      ],
    }),
  )
})

it('saves own attribute settings of the board with the rest of its settings', async () => {
  const save = vi.fn<BoardSettingsPageDeps['save']>(async () => {})

  await mount(
    {
      remove: vi.fn<BoardSettingsPageDeps['remove']>(),
      save,
      view: vi.fn<BoardSettingsPageDeps['view']>(async () => board),
    },
    vi.fn<() => void>(),
  )
  await expect.element(page.getByText('Same as the space.')).toBeInTheDocument()
  await page.getByRole('button', { name: 'Override' }).click()
  await page.getByRole('checkbox', { name: 'Available' }).click()
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      attributeSettings: {
        overridden: true,
        settings: [{ id: '5', isEnabled: false, showOnCard: false }],
      },
    }),
  )
})

const mountWithSave = async () => {
  const save = vi.fn<BoardSettingsPageDeps['save']>(async () => {})
  await mount(
    {
      remove: vi.fn<BoardSettingsPageDeps['remove']>(),
      save,
      view: vi.fn<BoardSettingsPageDeps['view']>(async () => board),
    },
    vi.fn<() => void>(),
  )
  return save
}

it('asks before saving when a removed column has issues, and saves on confirm', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const save = await mountWithSave()

  await page.getByRole('button', { name: 'Delete column' }).first().click()
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(confirm).toHaveBeenCalledWith(
    'Delete the removed columns? Their 3 issues will be deleted too.',
  )
  await vi.waitFor(() =>
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        columns: [{ category: 'Completed', color: '#d65f63', id: '2', name: 'Done' }],
      }),
    ),
  )
})

it('keeps the board unsaved when the user cancels deleting a column with issues', async () => {
  vi.spyOn(window, 'confirm').mockReturnValue(false)
  const save = await mountWithSave()

  await page.getByRole('button', { name: 'Delete column' }).first().click()
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(save).not.toHaveBeenCalled()
  await expect.element(page.getByLabelText('Name', { exact: true }).first()).toBeInTheDocument()
})

it('saves without asking when the removed column has no issues', async () => {
  const confirm = vi.spyOn(window, 'confirm')
  const save = await mountWithSave()

  await page.getByRole('button', { name: 'Delete column' }).nth(1).click()
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(confirm).not.toHaveBeenCalled()
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      columns: [{ category: 'Created', color: '#4774d4', id: '1', name: 'To do' }],
    }),
  )
})

it('shows no attribute settings on the backlog, which follows its space', async () => {
  await mount(
    {
      remove: vi.fn<BoardSettingsPageDeps['remove']>(),
      save: vi.fn<BoardSettingsPageDeps['save']>(async () => {}),
      view: vi.fn<BoardSettingsPageDeps['view']>(async () => ({ ...board, isDefault: true })),
    },
    vi.fn<() => void>(),
  )

  await expect.element(page.getByText('Roadmap').first()).toBeInTheDocument()
  await expect.element(page.getByRole('heading', { name: 'Attributes' })).not.toBeInTheDocument()
})
