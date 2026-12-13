import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'

import { ApiError } from '#infrastructure/api/request'
import PageHeader from '#layers/workspace/app/shared/components/PageHeader/PageHeader.vue'
import type { TourStateDeps } from '#layers/workspace/app/shared/composables/useTour'
import { createOrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

import type { AppLayoutData, AppLayoutDeps, RoutableProblem } from './AppLayout.deps'
import AppLayout from './AppLayout.vue'

const data: AppLayoutData = {
  attributes: [],
  organization: {
    adminSections: ['general', 'permissions', 'transactions'],
    canCreateSpaces: true,
    color: '#4774d4',
    hasGettingStartedBoard: false,
    id: '1',
    initial: 'A',
    isPersonal: false,
    name: 'Acme',
  },
  spaces: [{ color: '#4774d4', icon: 'Stack' as const, key: 'product', name: 'Product' }],
  user: { color: '#4774d4', initials: 'AL', name: 'Ada Lovelace', tariffName: 'Free' },
}

const createTourDeps = () => ({
  loadStatus: vi.fn<TourStateDeps['loadStatus']>(async () => 'completed'),
  saveStatus: vi.fn<TourStateDeps['saveStatus']>(async () => undefined),
})

const createTours = (unseen: Array<keyof AppLayoutDeps['tours']> = []) => {
  const tours = {
    admin: createTourDeps(),
    basics: createTourDeps(),
    createSpaces: createTourDeps(),
  }
  unseen.forEach((name) => tours[name].loadStatus.mockResolvedValue(undefined))
  return tours
}

const createDeps = (overrides: Partial<AppLayoutDeps> = {}): AppLayoutDeps => ({
  feedback: { send: vi.fn<AppLayoutDeps['feedback']['send']>(async () => undefined) },
  logout: vi.fn<AppLayoutDeps['logout']>(async () => undefined),
  tours: createTours(),
  view: vi.fn<AppLayoutDeps['view']>(async () => ({ data, status: 'success' })),
  ...overrides,
})

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (deps: AppLayoutDeps, content: () => unknown = () => h('p', 'Issues page')) => {
  currentWrapper = await mountSuspended(AppLayout, {
    attachTo: document.body,
    props: {
      deps,
      onOrganizationSwitched: vi.fn<() => void>(),
      onViewProblem: vi.fn<(problem: RoutableProblem) => void>(),
      organizationKey: 'acme-ab12',
      organizationRoutes: createOrganizationRoutes('acme-ab12'),
    },
    route: '/organizations/acme-ab12/issues',
    slots: { default: content },
  })
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('shows desktop navigation', async () => {
  await page.viewport(1280, 800)
  await mount(createDeps())

  await expect.element(page.getByRole('link', { name: 'All issues' })).toBeInTheDocument()
  await expect.element(page.getByRole('link', { name: 'Create space' })).toBeInTheDocument()
  await expect.element(page.getByText('Free')).toBeInTheDocument()
})

it("opens the navigation from the page header's menu button", async () => {
  await page.viewport(390, 844)
  await mount(createDeps(), () => h(PageHeader, { title: 'All issues' }))

  await page.getByRole('button', { name: 'Open menu' }).click()

  await expect.element(page.getByRole('link', { name: 'All issues' })).toBeVisible()
})

it('links the member to the account in the organization', async () => {
  await page.viewport(1280, 800)
  await mount(createDeps())

  await page.getByRole('button', { name: 'User menu' }).click()
  await expect
    .element(page.getByRole('menuitem', { name: 'Organization profile' }))
    .toHaveAttribute('href', '/organizations/acme-ab12/account')
})

it('hides admin settings without any admin access', async () => {
  await page.viewport(1280, 800)
  await mount(
    createDeps({
      view: vi.fn<AppLayoutDeps['view']>(async () => ({
        data: {
          ...data,
          organization: {
            ...data.organization,
            adminSections: [],
          },
        },
        status: 'success',
      })),
    }),
  )

  await expect.element(page.getByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
})

it('routes the admin link to the first section the user can open', async () => {
  await page.viewport(1280, 800)
  await mount(
    createDeps({
      view: vi.fn<AppLayoutDeps['view']>(async () => ({
        data: {
          ...data,
          organization: {
            ...data.organization,
            adminSections: ['permissions', 'transactions'],
          },
        },
        status: 'success',
      })),
    }),
  )

  await expect
    .element(page.getByRole('link', { name: 'Admin' }))
    .toHaveAttribute('href', expect.stringContaining('permissions'))
})

it('introduces a new user to everything they can do, in one tour', async () => {
  const tours = createTours(['admin', 'basics', 'createSpaces'])
  await page.viewport(1280, 800)

  await mount(createDeps({ tours }))

  await expect.element(page.getByText('Your organizations')).toBeInTheDocument()
  await expect.element(page.getByText('1 of 4')).toBeInTheDocument()
  for (const title of [
    'Spaces, backlog, and boards',
    'Spaces for your projects',
    'Organization admin',
  ]) {
    await page.getByRole('button', { name: 'Next' }).click()
    await expect.element(page.getByText(title)).toBeInTheDocument()
  }
  await page.getByRole('button', { name: 'Start working' }).click()

  // Each tour is saved on its own, so none of them runs again anywhere.
  await vi.waitFor(() => {
    expect(tours.basics.saveStatus).toHaveBeenCalledWith('completed')
    expect(tours.createSpaces.saveStatus).toHaveBeenCalledWith('completed')
    expect(tours.admin.saveStatus).toHaveBeenCalledWith('completed')
  })
})

it('shows only the tours the user has not seen', async () => {
  const tours = createTours(['admin', 'createSpaces'])
  await page.viewport(1280, 800)

  await mount(createDeps({ tours }))

  await expect.element(page.getByText('Spaces for your projects')).toBeInTheDocument()
  await expect.element(page.getByText('1 of 2')).toBeInTheDocument()
  await expect.element(page.getByText('Your organizations')).not.toBeInTheDocument()
})

it('starts a new personal organization with its hint cards, and leaves its admin for later', async () => {
  const tours = createTours(['admin', 'basics', 'createSpaces'])
  await page.viewport(1280, 800)

  await mount(
    createDeps({
      tours,
      view: vi.fn<AppLayoutDeps['view']>(async () => ({
        data: {
          ...data,
          organization: {
            ...data.organization,
            hasGettingStartedBoard: true,
            isPersonal: true,
            name: 'Personal',
          },
        },
        status: 'success',
      })),
    }),
  )

  await expect.element(page.getByText('Start with the hint cards')).toBeInTheDocument()
  await expect.element(page.getByText('1 of 4')).toBeInTheDocument()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect
    .element(page.getByText('Personal is just for you', { exact: false }))
    .toBeInTheDocument()
  expect(tours.admin.loadStatus).not.toHaveBeenCalled()
})

const member = (
  spaces: AppLayoutData['spaces'],
  rights: Partial<AppLayoutData['organization']> = {},
): AppLayoutDeps['view'] =>
  vi.fn<AppLayoutDeps['view']>(async () => ({
    data: {
      ...data,
      organization: {
        ...data.organization,
        adminSections: [],
        canCreateSpaces: false,
        ...rights,
      },
      spaces,
    },
    status: 'success',
  }))

it('tells a member without spaces that the admins give access, and tours nothing yet', async () => {
  const tours = createTours(['admin', 'basics', 'createSpaces'])
  await page.viewport(1280, 800)

  await mount(createDeps({ tours, view: member([]) }))

  await expect
    .element(page.getByText('No spaces you can see yet. The organization’s admins give access.'))
    .toBeInTheDocument()
  await expect
    .element(page.getByText('Create one to start', { exact: false }))
    .not.toBeInTheDocument()
  expect(tours.basics.loadStatus).not.toHaveBeenCalled()
  expect(tours.createSpaces.loadStatus).not.toHaveBeenCalled()
  expect(tours.admin.loadStatus).not.toHaveBeenCalled()
})

it('introduces a member only to what they were given', async () => {
  const tours = createTours(['admin', 'basics', 'createSpaces'])
  await page.viewport(1280, 800)

  await mount(createDeps({ tours, view: member(data.spaces) }))

  await expect.element(page.getByText('Your organizations')).toBeInTheDocument()
  await expect.element(page.getByText('1 of 2')).toBeInTheDocument()
  expect(tours.createSpaces.loadStatus).not.toHaveBeenCalled()
  expect(tours.admin.loadStatus).not.toHaveBeenCalled()
})

it('describes only the admin sections the user can reach', async () => {
  const tours = createTours(['admin'])
  await page.viewport(1280, 800)

  await mount(createDeps({ tours, view: member(data.spaces, { adminSections: ['permissions'] }) }))

  await expect.element(page.getByText('Organization admin')).toBeInTheDocument()
  await expect
    .element(
      page.getByText('Invite people and choose which spaces each of them sees', { exact: false }),
    )
    .toBeInTheDocument()
  await expect
    .element(page.getByText('Rename the organization', { exact: false }))
    .not.toBeInTheDocument()
})

it('sends feedback from the sidebar', async () => {
  const send = vi.fn<AppLayoutDeps['feedback']['send']>(async () => undefined)
  await page.viewport(1280, 800)
  await mount(createDeps({ feedback: { send } }))

  await page.getByRole('button', { name: 'Send feedback' }).click()
  const dialog = page.getByRole('dialog', { name: 'Send feedback' })
  await expect.element(dialog.getByRole('button', { exact: true, name: 'Send' })).toBeDisabled()
  await dialog.getByRole('button', { name: 'Idea' }).click()
  await dialog.getByLabelText('Message').fill('Add a dark theme to the board')
  await dialog.getByLabelText('Contact (optional)').fill('ada@example.com')
  await dialog.getByRole('button', { exact: true, name: 'Send' }).click()

  await expect.element(dialog).not.toBeInTheDocument()
  expect(send).toHaveBeenCalledWith({
    browser: navigator.userAgent,
    contact: 'ada@example.com',
    locale: 'en',
    message: 'Add a dark theme to the board',
    page: location.href,
    type: 'idea',
  })
})

it('keeps the feedback and shows why it was not sent', async () => {
  const send = vi.fn<AppLayoutDeps['feedback']['send']>(async () => {
    throw new ApiError(400, 'The message is too long.')
  })
  await page.viewport(1280, 800)
  await mount(createDeps({ feedback: { send } }))

  await page.getByRole('button', { name: 'Send feedback' }).click()
  const dialog = page.getByRole('dialog', { name: 'Send feedback' })
  await dialog.getByLabelText('Message').fill('Cards jump after a move')
  await dialog.getByRole('button', { exact: true, name: 'Send' }).click()

  await expect.element(dialog.getByText('The message is too long.')).toBeVisible()
  await expect.element(dialog.getByLabelText('Message')).toHaveValue('Cards jump after a move')
})
