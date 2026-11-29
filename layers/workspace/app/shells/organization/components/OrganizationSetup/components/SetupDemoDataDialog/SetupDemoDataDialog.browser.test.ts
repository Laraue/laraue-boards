import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import type { SetupDemoDataDialogDeps } from './SetupDemoDataDialog.deps'
import SetupDemoDataDialog from './SetupDemoDataDialog.vue'

const createDeps = (): SetupDemoDataDialogDeps => ({
  addDemoData: vi.fn<SetupDemoDataDialogDeps['addDemoData']>(async () => undefined),
  complete: vi.fn<SetupDemoDataDialogDeps['complete']>(async () => undefined),
})

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (deps: SetupDemoDataDialogDeps, onCompleted = vi.fn<() => void>()) => {
  currentWrapper = await mountSuspended(SetupDemoDataDialog, {
    attachTo: document.body,
    props: {
      defaultSpaceKey: 'MAR',
      deps,
      onCompleted,
      spaces: [
        { key: 'DEV', name: 'Development' },
        { key: 'MAR', name: 'Marketing' },
      ],
    },
    route: '/organizations/acme-ab12/issues',
  })
}

const dialog = () => page.getByRole('dialog')

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('adds the example issues to the backlog of the given space by default, with the fields folded away', async () => {
  const deps = createDeps()
  const onCompleted = vi.fn<() => void>()
  await mount(deps, onCompleted)

  await expect
    .element(dialog().getByRole('button', { name: /Add example issues/ }))
    .toHaveAttribute('aria-pressed', 'true')
  await expect
    .element(dialog().getByRole('button', { name: /Add example issues/ }))
    .toHaveTextContent('5 issues in the backlog of Marketing')
  await expect
    .element(dialog().getByRole('button', { exact: true, name: 'Backlog' }))
    .not.toBeInTheDocument()
  await dialog().getByRole('button', { name: 'Finish' }).click()

  const input = vi.mocked(deps.addDemoData).mock.calls[0]![0]
  expect(input).toEqual(expect.objectContaining({ spaceKey: 'MAR', target: 'backlog' }))
  expect(input.issues).toHaveLength(5)
  expect(deps.complete).toHaveBeenCalledWith({ demoDataAdded: true })
  expect(onCompleted).toHaveBeenCalledTimes(1)
})

it('finishes empty when chosen, hiding the customize link', async () => {
  const deps = createDeps()
  await mount(deps)

  await dialog()
    .getByRole('button', { name: /Start empty/ })
    .click()
  await expect.element(dialog().getByRole('button', { name: 'Customize' })).not.toBeInTheDocument()
  await dialog().getByRole('button', { name: 'Finish' }).click()

  expect(deps.addDemoData).not.toHaveBeenCalled()
  expect(deps.complete).toHaveBeenCalledWith({ demoDataAdded: false })
})

it('adds only the issues left in the list, to a new board with the statuses', async () => {
  const deps = createDeps()
  await mount(deps)

  await dialog().getByRole('button', { name: 'Customize' }).click()
  await expect
    .element(dialog().getByRole('button', { name: 'Customize' }))
    .toHaveAttribute('aria-expanded', 'true')
  await expect.element(dialog().getByLabelText('Board name')).not.toBeInTheDocument()
  await dialog().getByRole('button', { name: 'New board' }).click()
  await dialog().getByRole('button', { name: 'Delete issue' }).first().click()
  await expect
    .element(dialog().getByRole('button', { name: /Add example issues/ }))
    .toHaveTextContent(
      'A “Getting started” board with the columns To Do → In Progress → Review → Done and 4 issues',
    )
  await dialog().getByRole('button', { name: 'Finish' }).click()

  const input = vi.mocked(deps.addDemoData).mock.calls[0]![0]
  expect(input).toEqual(
    expect.objectContaining({
      boardName: 'Getting started',
      statuses: [
        { category: 'Created', name: 'To Do' },
        { category: 'InProgress', name: 'In Progress' },
        { category: 'Review', name: 'Review' },
        { category: 'Completed', name: 'Done' },
      ],
      target: 'board',
    }),
  )
  expect(input.issues).toHaveLength(4)
})

it('shows no space choice when the organization has one space', async () => {
  const deps = createDeps()
  currentWrapper = await mountSuspended(SetupDemoDataDialog, {
    attachTo: document.body,
    props: {
      defaultSpaceKey: 'DEV',
      deps,
      onCompleted: vi.fn<() => void>(),
      spaces: [{ key: 'DEV', name: 'Development' }],
    },
    route: '/organizations/acme-ab12/issues',
  })

  await dialog().getByRole('button', { name: 'Customize' }).click()
  await expect.element(dialog().getByRole('button', { name: 'New board' })).toBeInTheDocument()
  await expect.element(dialog().getByLabelText('Space')).not.toBeInTheDocument()
  await dialog().getByRole('button', { name: 'Finish' }).click()

  expect(vi.mocked(deps.addDemoData).mock.calls[0]![0].spaceKey).toBe('DEV')
})

it('teaches moving issues onto a board in the backlog, and dragging between columns on a board', async () => {
  const deps = createDeps()
  await mount(deps)

  await dialog().getByRole('button', { name: 'Customize' }).click()
  const titles = dialog().getByRole('textbox', { name: 'Issue title' })
  await expect
    .element(titles.nth(1))
    .toHaveValue('Create a board, then move issues onto it from the backlog')
  await dialog().getByRole('button', { name: 'New board' }).click()
  await expect
    .element(titles.nth(1))
    .toHaveValue('Drag an issue to another column to change its status')
  await titles.nth(1).fill('My own issue')
  await dialog().getByRole('button', { exact: true, name: 'Backlog' }).click()
  await expect.element(titles.nth(1)).toHaveValue('My own issue')
})
