import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { ApiError } from '#infrastructure/api/request'
import type { TourStateDeps } from '#layers/workspace/app/shared/composables/useTour'

import type {
  OrganizationEntry,
  OrganizationPickerItem,
  OrganizationPickerPageDeps,
} from './OrganizationPickerPage.deps'
import OrganizationPickerPage from './OrganizationPickerPage.vue'

type Item = OrganizationPickerItem

const organization: Item = {
  canLeave: true,
  color: '#4774d4',
  id: '42',
  initial: 'L',
  isPersonal: false,
  key: 'laraue-HF2P0',
  name: 'Laraue',
}

const createTourDeps = () => ({
  loadStatus: vi.fn<TourStateDeps['loadStatus']>(async () => 'completed'),
  saveStatus: vi.fn<TourStateDeps['saveStatus']>(async () => undefined),
})

const createDeps = (
  view: OrganizationPickerPageDeps['view'],
  select: OrganizationPickerPageDeps['select'] = vi.fn<OrganizationPickerPageDeps['select']>(),
  leave: OrganizationPickerPageDeps['leave'] = vi.fn<OrganizationPickerPageDeps['leave']>(),
): OrganizationPickerPageDeps => ({ leave, select, tour: createTourDeps(), view })

type OnSelected = (organizationKey: string, entry: OrganizationEntry) => void

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (
  props: OrganizationPickerPageDeps,
  onSelected: OnSelected,
  openSingle = false,
) => {
  currentWrapper = await mountSuspended(OrganizationPickerPage, {
    attachTo: document.body,
    props: { deps: props, onSelected, openSingle },
  })
  return currentWrapper
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('shows organizations and selects one', async () => {
  const view = vi.fn<OrganizationPickerPageDeps['view']>(async () => [organization])
  const select = vi.fn<OrganizationPickerPageDeps['select']>(async () => ({}))
  const onSelected = vi.fn<OnSelected>()

  await mount(createDeps(view, select), onSelected)

  await expect.element(page.getByText('Team organization')).toBeInTheDocument()
  await page.getByRole('button', { exact: true, name: 'Laraue' }).click()

  expect(select).toHaveBeenCalledWith({ organizationId: '42' })
  expect(onSelected).toHaveBeenCalledWith('laraue-HF2P0', {})
})

it('opens the only organization right after sign-in, on its Getting started board', async () => {
  const personal = { ...organization, canLeave: false, isPersonal: true, key: 'ada-AB12' }
  const view = vi.fn<OrganizationPickerPageDeps['view']>(async () => [personal])
  const entry = { onboardingBoard: { boardId: '7', spaceKey: 'TSK' } }
  const select = vi.fn<OrganizationPickerPageDeps['select']>(async () => entry)
  const onSelected = vi.fn<OnSelected>()

  await mount(createDeps(view, select), onSelected, true)

  await vi.waitFor(() => expect(onSelected).toHaveBeenCalledWith('ada-AB12', entry))
  expect(select).toHaveBeenCalledWith({ organizationId: '42' })
})

it('shows the picker after sign-in when there are several organizations', async () => {
  const view = vi.fn<OrganizationPickerPageDeps['view']>(async () => [
    { ...organization, canLeave: false, id: '1', isPersonal: true, key: 'ada-AB12', name: 'Ada' },
    organization,
  ])
  const select = vi.fn<OrganizationPickerPageDeps['select']>(async () => ({}))

  await mount(createDeps(view, select), vi.fn<OnSelected>(), true)

  await expect.element(page.getByText('Personal organization')).toBeInTheDocument()
  await expect
    .element(page.getByRole('button', { exact: true, name: 'Laraue' }))
    .toBeInTheDocument()
  expect(select).not.toHaveBeenCalled()
})

it('shows the picker when it is opened from the switcher, even with one organization', async () => {
  const view = vi.fn<OrganizationPickerPageDeps['view']>(async () => [organization])
  const select = vi.fn<OrganizationPickerPageDeps['select']>(async () => ({}))

  await mount(createDeps(view, select), vi.fn<OnSelected>())

  await expect
    .element(page.getByRole('button', { exact: true, name: 'Laraue' }))
    .toBeInTheDocument()
  expect(select).not.toHaveBeenCalled()
})

it('shows no organizations when the list is empty', async () => {
  const view = vi.fn<OrganizationPickerPageDeps['view']>(async () => [])

  await mount(createDeps(view), vi.fn<OnSelected>())

  await expect.element(page.getByText('No organizations yet')).toBeInTheDocument()
  await expect
    .element(page.getByRole('button', { exact: true, name: 'Laraue' }))
    .not.toBeInTheDocument()
})

it('leaves a team organization and reloads the list', async () => {
  const view = vi.fn<OrganizationPickerPageDeps['view']>(async () => [organization])
  const leave = vi.fn<OrganizationPickerPageDeps['leave']>(async () => {})
  vi.spyOn(window, 'confirm').mockReturnValue(true)

  await mount(createDeps(view, undefined, leave), vi.fn<OnSelected>())
  await page.getByRole('button', { name: 'Leave Laraue' }).click()

  expect(leave).toHaveBeenCalledWith({ id: '42' })
  await vi.waitFor(() => expect(view).toHaveBeenCalledTimes(2))
})

it('does not offer leaving an owned organization', async () => {
  const view = vi.fn<OrganizationPickerPageDeps['view']>(async () => [
    { ...organization, canLeave: false },
  ])

  await mount(createDeps(view), vi.fn<OnSelected>())

  await expect.element(page.getByRole('button', { name: 'Leave Laraue' })).not.toBeInTheDocument()
})

it('introduces the personal organization once', async () => {
  const tour = createTourDeps()
  tour.loadStatus.mockResolvedValue(undefined)
  const view = vi.fn<OrganizationPickerPageDeps['view']>(async () => [
    { ...organization, isPersonal: true },
  ])

  await mount({ ...createDeps(view), tour }, vi.fn<OnSelected>())

  await expect.element(page.getByText('Your personal workspace')).toBeInTheDocument()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect.element(page.getByText('Bring your team together')).toBeInTheDocument()
  await page.getByRole('button', { name: 'Start working' }).click()

  await vi.waitFor(() => expect(tour.saveStatus).toHaveBeenCalledWith('completed'))

  await currentWrapper?.unmount()
  currentWrapper = undefined
  tour.loadStatus.mockResolvedValue('completed')
  await mount({ ...createDeps(view), tour }, vi.fn<OnSelected>())

  await expect.element(page.getByText('Your personal workspace')).not.toBeInTheDocument()
})

it('reloads the organizations when the failed request is retried', async () => {
  const view = vi
    .fn<OrganizationPickerPageDeps['view']>()
    .mockRejectedValueOnce(new ApiError(403))
    .mockResolvedValue([organization])

  await mount(createDeps(view), vi.fn<OnSelected>())

  await page.getByRole('button', { name: 'Try again' }).click()

  await expect
    .element(page.getByRole('button', { exact: true, name: 'Laraue' }))
    .toBeInTheDocument()
})

it('stays on the picker and shows the message when selecting fails', async () => {
  const view = vi.fn<OrganizationPickerPageDeps['view']>(async () => [organization])
  const select = vi.fn<OrganizationPickerPageDeps['select']>(async () => {
    throw new ApiError(400, 'This organization is no longer available.')
  })
  const onSelected = vi.fn<OnSelected>()

  await mount(createDeps(view, select), onSelected)

  await page.getByRole('button', { exact: true, name: 'Laraue' }).click()

  await expect
    .element(page.getByText('This organization is no longer available.'))
    .toBeInTheDocument()
  expect(onSelected).not.toHaveBeenCalled()
})

it('keeps a failed load on the page', async () => {
  const view = vi.fn<OrganizationPickerPageDeps['view']>(async () => {
    throw new ApiError(500)
  })

  await mount(createDeps(view), vi.fn<OnSelected>())

  await expect.element(page.getByText('Could not load organizations')).toBeInTheDocument()
})
