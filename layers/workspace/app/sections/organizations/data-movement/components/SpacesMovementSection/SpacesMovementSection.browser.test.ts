import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { ApiError } from '#infrastructure/api/request'
import type { DataMovementPageData } from '#layers/workspace/app/sections/organizations/data-movement/DataMovementPage.deps'
import type { OrganizationSelectDeps } from '#layers/workspace/app/sections/organizations/shared/components/OrganizationSelect/OrganizationSelect.deps'

import type { MoveSpacesDialogDeps } from './components/MoveSpacesDialog/MoveSpacesDialog.deps'
import type { SpacesMovementSectionDeps } from './SpacesMovementSection.deps'
import SpacesMovementSection from './SpacesMovementSection.vue'

const spaces: DataMovementPageData['spaces'] = [
  { boards: [], color: '#aaa', icon: 'Stack', key: '9', name: 'Default Space' },
  { boards: [], color: '#000', icon: 'Stack', key: '10', name: 'Development' },
  { boards: [], color: '#fff', icon: 'Stack', key: '11', name: 'Product' },
]

const createDeps = (overrides: Partial<MoveSpacesDialogDeps> = {}): SpacesMovementSectionDeps => ({
  dialog: {
    moveSpaces: vi.fn<MoveSpacesDialogDeps['moveSpaces']>(async () => {}),
    organizationSelect: {
      loadOrganizations: vi.fn<OrganizationSelectDeps['loadOrganizations']>(async () => [
        { label: 'Current', value: '1' },
        { label: 'Target', value: '2' },
      ]),
    },
    ...overrides,
  },
})

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (
  deps: SpacesMovementSectionDeps,
  onMoved: () => void = vi.fn<() => void>(),
  sectionSpaces: DataMovementPageData['spaces'] = spaces,
) => {
  currentWrapper = await mountSuspended(SpacesMovementSection, {
    attachTo: document.body,
    props: { deps, onMoved, spaces: sectionSpaces },
    route: '/organizations/acme-ab12/admin/data-movement',
  })
  return currentWrapper
}

const dialog = () => page.getByRole('dialog')

const chooseOrganization = async () => {
  await dialog().getByLabelText('Organization').click()
  await expect.element(page.getByRole('option', { name: 'Target' })).toBeInTheDocument()
  await page.getByRole('option', { name: 'Target' }).click()
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('lists every space, including the one created with the organization', async () => {
  await mount(createDeps())

  await expect.element(page.getByLabelText('Select Default Space')).toBeInTheDocument()
  await expect.element(page.getByLabelText('Select Development')).toBeInTheDocument()
})

it('shows an empty state when the organization has no spaces', async () => {
  await mount(createDeps(), vi.fn<() => void>(), [])

  await expect.element(page.getByText('No spaces.')).toBeInTheDocument()
})

it('moves a single space through its row action without touching the selection', async () => {
  const moveSpaces = vi.fn<MoveSpacesDialogDeps['moveSpaces']>(async () => {})
  const onMoved = vi.fn<() => void>()

  await mount(createDeps({ moveSpaces }), onMoved)

  await page.getByLabelText('Select Product').click()
  await page.getByLabelText('Move Development').click()
  await chooseOrganization()
  await dialog().getByRole('button', { exact: true, name: 'Move' }).click()

  expect(moveSpaces).toHaveBeenCalledWith({ destinationOrganizationId: '2', spaceKeys: ['10'] })
  expect(onMoved).toHaveBeenCalledTimes(1)
})

it('moves every selected space through the bulk action', async () => {
  const moveSpaces = vi.fn<MoveSpacesDialogDeps['moveSpaces']>(async () => {})

  await mount(createDeps({ moveSpaces }))

  await page.getByLabelText('Select Development').click()
  await page.getByLabelText('Select Product').click()
  await page.getByRole('button', { name: 'Move spaces' }).click()
  await chooseOrganization()
  await dialog().getByRole('button', { exact: true, name: 'Move' }).click()

  expect(moveSpaces).toHaveBeenCalledWith({
    destinationOrganizationId: '2',
    spaceKeys: ['10', '11'],
  })
})

it('drops the selection when it is cleared', async () => {
  await mount(createDeps())

  await page.getByLabelText('Select Development').click()
  await expect.element(page.getByText('1 selected')).toBeInTheDocument()

  await page.getByRole('button', { name: 'Clear' }).click()

  await expect.element(page.getByText('1 selected')).not.toBeInTheDocument()
  await expect.element(page.getByLabelText('Select Development')).not.toBeChecked()
})

it('keeps the dialog open and reports the failure without moving on', async () => {
  const moveSpaces = vi.fn<MoveSpacesDialogDeps['moveSpaces']>(async () => {
    throw new ApiError(400, 'The destination organization is full.')
  })
  const onMoved = vi.fn<() => void>()

  await mount(createDeps({ moveSpaces }), onMoved)

  await page.getByLabelText('Move Development').click()
  await chooseOrganization()
  await dialog().getByRole('button', { exact: true, name: 'Move' }).click()

  await expect
    .element(dialog().getByText('The destination organization is full.'))
    .toBeInTheDocument()
  expect(onMoved).not.toHaveBeenCalled()
})

it('resets the destination and the previous failure when the dialog is opened again', async () => {
  const moveSpaces = vi.fn<MoveSpacesDialogDeps['moveSpaces']>(async () => {
    throw new ApiError(400, 'The destination organization is full.')
  })

  await mount(createDeps({ moveSpaces }))

  await page.getByLabelText('Move Development').click()
  await chooseOrganization()
  await dialog().getByRole('button', { exact: true, name: 'Move' }).click()
  await expect
    .element(dialog().getByText('The destination organization is full.'))
    .toBeInTheDocument()

  await dialog().getByRole('button', { name: 'Cancel' }).click()
  await page.getByLabelText('Move Product').click()

  await expect
    .element(dialog().getByText('The destination organization is full.'))
    .not.toBeInTheDocument()
  await expect.element(dialog().getByLabelText('Organization')).toHaveValue('')
  await expect.element(dialog().getByRole('button', { exact: true, name: 'Move' })).toBeDisabled()
})
