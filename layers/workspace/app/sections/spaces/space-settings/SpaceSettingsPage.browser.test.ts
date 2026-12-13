import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { shallowRef } from 'vue'
import { matchedRouteKey } from 'vue-router'

import { useRouter } from '#app'
import { ApiError } from '#infrastructure/api/request'
import { createOrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

import type { SpaceSettingsPageData, SpaceSettingsPageDeps } from './SpaceSettingsPage.deps'
import SpaceSettingsPage from './SpaceSettingsPage.vue'

const pageData: SpaceSettingsPageData = {
  attributeSettings: {
    attributes: [
      { color: '#555', icon: 'Tag', id: '5', isEnabled: true, name: 'Type', showOnCard: true },
    ],
    inherited: {
      attributes: [
        { color: '#555', icon: 'Tag', id: '5', isEnabled: true, name: 'Type', showOnCard: true },
      ],
      source: 'organization',
    },
    source: 'organization',
  },
  canDelete: true,
  canUpdate: true,
  color: '#4774d4',
  description: '',
  icon: 'Stack',
  links: [{ description: 'Product docs', id: '1', url: 'https://example.com/docs' }],
  name: 'Product',
}

const createDeps = (overrides: Partial<SpaceSettingsPageDeps> = {}): SpaceSettingsPageDeps => ({
  remove: vi.fn<SpaceSettingsPageDeps['remove']>(async () => {}),
  save: vi.fn<SpaceSettingsPageDeps['save']>(async () => {}),
  view: vi.fn<SpaceSettingsPageDeps['view']>(async () => pageData),
  ...overrides,
})

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (
  deps: SpaceSettingsPageDeps,
  onDeleted: () => void = vi.fn<() => void>(),
  onUpdated: (spaceKey: string) => void = vi.fn<(spaceKey: string) => void>(),
) => {
  const router = useRouter()
  const route = '/organizations/acme-ab12/spaces/product/settings'
  currentWrapper = await mountSuspended(SpaceSettingsPage, {
    attachTo: document.body,
    // The isolated section still needs the route record normally provided by RouterView.
    global: {
      provide: {
        [matchedRouteKey]: shallowRef(router.resolve(route).matched.at(-1)),
      },
    },
    props: {
      deps,
      onDeleted,
      onUpdated,
      organizationRoutes: createOrganizationRoutes('acme-ab12'),
      spaceKey: 'PRD',
    },
    route,
  })
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
  vi.restoreAllMocks()
})

it('keeps unsaved settings when leaving is declined and leaves after confirmation', async () => {
  await mount(createDeps())
  await page.getByLabelText('Name').fill('Unsaved name')
  const router = useRouter()
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)

  await router.push('/terms')
  expect(router.currentRoute.value.path).toBe('/organizations/acme-ab12/spaces/product/settings')
  expect(confirm).toHaveBeenCalledOnce()

  confirm.mockReturnValue(true)
  await router.push('/terms')
  expect(router.currentRoute.value.path).toBe('/terms')
})

it('saves the settings, description and links with one button and reports the uppercased key', async () => {
  const save = vi.fn<SpaceSettingsPageDeps['save']>(async () => {})
  const onUpdated = vi.fn<(spaceKey: string) => void>()

  await mount(createDeps({ save }), vi.fn<() => void>(), onUpdated)
  await page.getByLabelText('Name').fill('Product team')
  await page.getByLabelText('Key').fill('tem')
  await page.getByRole('button', { name: 'Add link' }).click()
  await page.getByLabelText('URL').last().fill('https://github.com/acme/web')
  await page.getByLabelText('What it is').last().fill('Web app')
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(save).toHaveBeenCalledWith({
    attributeSettings: null,
    color: '#4774d4',
    description: '',
    icon: 'Stack',
    links: [
      { description: 'Product docs', id: '1', url: 'https://example.com/docs' },
      { description: 'Web app', url: 'https://github.com/acme/web' },
    ],
    name: 'Product team',
    newKey: 'TEM',
    oldKey: 'PRD',
  })
  expect(onUpdated).toHaveBeenCalledWith('TEM')
})

it('does not save a key that is not three Latin letters', async () => {
  const save = vi.fn<SpaceSettingsPageDeps['save']>(async () => {})

  await mount(createDeps({ save }))
  await page.getByLabelText('Key').fill('ПРД')
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(save).not.toHaveBeenCalled()
})

it('saves a removed link and ignores an empty new row', async () => {
  const save = vi.fn<SpaceSettingsPageDeps['save']>(async () => {})

  await mount(createDeps({ save }))
  await page.getByRole('button', { name: 'Remove' }).click()
  await page.getByRole('button', { name: 'Add link' }).click()
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(save).toHaveBeenCalledWith(expect.objectContaining({ links: [] }))
})

it('deletes the space after confirmation', async () => {
  const remove = vi.fn<SpaceSettingsPageDeps['remove']>(async () => {})
  const onDeleted = vi.fn<() => void>()
  vi.spyOn(window, 'confirm').mockReturnValue(true)

  await mount(createDeps({ remove }), onDeleted)
  await page.getByRole('button', { name: 'Delete space' }).click()

  expect(remove).toHaveBeenCalledWith({ spaceKey: 'PRD' })
  expect(onDeleted).toHaveBeenCalledTimes(1)
})

it('shows a validation message and stays on the page when saving fails', async () => {
  const save = vi
    .fn<SpaceSettingsPageDeps['save']>()
    .mockRejectedValue(new ApiError(400, 'Key is already taken.'))
  const onUpdated = vi.fn<(spaceKey: string) => void>()

  await mount(createDeps({ save }), vi.fn<() => void>(), onUpdated)
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  await expect.element(page.getByText('Key is already taken.')).toBeInTheDocument()
  expect(onUpdated).not.toHaveBeenCalled()
})

it('hides unavailable settings actions', async () => {
  const view = vi.fn<SpaceSettingsPageDeps['view']>(async () => ({
    ...pageData,
    canDelete: false,
    canUpdate: false,
  }))

  await mount(createDeps({ view }))

  await expect.element(page.getByLabelText('Name')).toBeDisabled()
  await expect.element(page.getByLabelText('URL')).toBeDisabled()
  await expect.element(page.getByRole('button', { name: 'Add link' })).not.toBeInTheDocument()
  await expect
    .element(page.getByRole('button', { exact: true, name: 'Save' }))
    .not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Delete space' })).not.toBeInTheDocument()
})

it('reloads settings when the failed request is retried', async () => {
  const view = vi
    .fn<SpaceSettingsPageDeps['view']>()
    .mockRejectedValueOnce(new ApiError(403))
    .mockResolvedValue(pageData)

  await mount(createDeps({ view }))
  await page.getByRole('button', { name: 'Try again' }).click()

  await expect.element(page.getByLabelText('Name')).toHaveValue('Product')
})

it('saves own attribute settings of the space with the rest of its settings', async () => {
  const save = vi.fn<SpaceSettingsPageDeps['save']>(async () => {})

  await mount(createDeps({ save }), vi.fn<() => void>(), vi.fn<(spaceKey: string) => void>())
  await page.getByRole('button', { name: 'Override' }).click()
  await page.getByRole('checkbox', { name: 'Shown on cards' }).click()
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      attributeSettings: {
        overridden: true,
        settings: [{ id: '5', isEnabled: true, showOnCard: false }],
      },
    }),
  )
})
