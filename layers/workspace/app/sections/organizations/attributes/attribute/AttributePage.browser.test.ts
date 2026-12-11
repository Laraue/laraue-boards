import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { ApiError } from '#infrastructure/api/request'
import { COLORS } from '#layers/workspace/app/shared/constants/colors'
import { createOrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

import type { Attribute, AttributePageDeps } from './AttributePage.deps'
import AttributePage from './AttributePage.vue'

const textAttribute: Attribute = {
  color: COLORS.blue,
  data: { type: 'text' },
  icon: 'Tag',
  id: '7',
  isEnabled: true,
  name: 'Priority',
  showOnCard: true,
}

const listAttribute: Attribute = {
  color: COLORS.amber,
  data: {
    listValues: [
      { id: '1', name: 'Low' },
      { id: '2', name: 'High' },
    ],
    type: 'list',
  },
  icon: 'Tag',
  id: '7',
  isEnabled: true,
  name: 'Severity',
  showOnCard: true,
}

const createDeps = (
  overrides: Partial<AttributePageDeps> = {},
  attribute: Attribute = textAttribute,
): AttributePageDeps => ({
  delete: vi.fn<AttributePageDeps['delete']>(async () => {}),
  update: vi.fn<AttributePageDeps['update']>(async () => {}),
  view: vi.fn<AttributePageDeps['view']>(async () => attribute),
  ...overrides,
})

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (deps: AttributePageDeps, onFinished: () => void) => {
  currentWrapper = await mountSuspended(AttributePage, {
    attachTo: document.body,
    props: {
      attributeId: '7',
      deps,
      onFinished,
      organizationRoutes: createOrganizationRoutes('acme-ab12'),
    },
    route: '/organizations/acme-ab12/admin/attributes/7',
  })
  return currentWrapper
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('shows the loaded text attribute without an options editor', async () => {
  await mount(createDeps(), vi.fn<() => void>())

  await expect.element(page.getByLabelText('Name')).toHaveValue('Priority')
  await expect.element(page.getByRole('button', { name: 'Color' })).toHaveTextContent('Blue')
  await expect.element(page.getByRole('group', { name: 'Options' })).not.toBeInTheDocument()
})

it('shows the options of the loaded list attribute', async () => {
  await mount(createDeps({}, listAttribute), vi.fn<() => void>())

  await expect.element(page.getByLabelText('Name')).toHaveValue('Severity')
  await expect.element(page.getByRole('button', { name: 'Color' })).toHaveTextContent('Amber')
  await expect.element(page.getByRole('textbox', { name: 'Option 1' })).toHaveValue('Low')
  await expect.element(page.getByRole('textbox', { name: 'Option 2' })).toHaveValue('High')
})

it('submits the edited name and color', async () => {
  const update = vi.fn<AttributePageDeps['update']>(async () => {})
  const onFinished = vi.fn<() => void>()

  await mount(createDeps({ update }), onFinished)

  await page.getByLabelText('Name').fill('Severity')
  await page.getByRole('button', { name: 'Color' }).click()
  await page.getByRole('option', { name: 'Teal' }).click()
  await page.getByRole('button', { name: 'Save attribute' }).click()

  expect(update).toHaveBeenCalledWith({
    color: COLORS.teal,
    data: { type: 'text' },
    icon: 'Tag',
    id: '7',
    isEnabled: true,
    name: 'Severity',
    showOnCard: true,
  })
  expect(onFinished).toHaveBeenCalledTimes(1)
})

it('submits the icon picked from the list', async () => {
  const update = vi.fn<AttributePageDeps['update']>(async () => {})

  await mount(createDeps({ update }), vi.fn<() => void>())

  await page.getByRole('button', { name: 'Icon' }).click()
  await page.getByRole('option', { name: 'Flag' }).click()
  await page.getByRole('button', { name: 'Save attribute' }).click()

  expect(update).toHaveBeenCalledWith(expect.objectContaining({ icon: 'Flag', id: '7' }))
})

it('submits the organization defaults when they are switched off', async () => {
  const update = vi.fn<AttributePageDeps['update']>(async () => {})

  await mount(createDeps({ update }), vi.fn<() => void>())

  await page.getByRole('checkbox', { name: 'Available' }).click()
  await page.getByRole('checkbox', { name: 'Shown on cards' }).click()
  await page.getByRole('button', { name: 'Save attribute' }).click()

  expect(update).toHaveBeenCalledWith({
    color: COLORS.blue,
    data: { type: 'text' },
    icon: 'Tag',
    id: '7',
    isEnabled: false,
    name: 'Priority',
    showOnCard: false,
  })
})

it('submits edited options keeping the id of the existing ones', async () => {
  const update = vi.fn<AttributePageDeps['update']>(async () => {})

  await mount(createDeps({ update }, listAttribute), vi.fn<() => void>())

  await page.getByRole('textbox', { name: 'Option 1' }).fill('Lowest')
  await page.getByRole('button', { name: 'Add option' }).click()
  await page.getByRole('textbox', { name: 'Option 3' }).fill('Critical')
  await page.getByRole('button', { name: 'Save attribute' }).click()

  expect(update).toHaveBeenCalledWith({
    color: COLORS.amber,
    data: {
      listValues: [
        { id: '1', name: 'Lowest' },
        { id: '2', name: 'High' },
        { id: null, name: 'Critical' },
      ],
      type: 'list',
    },
    icon: 'Tag',
    id: '7',
    isEnabled: true,
    name: 'Severity',
    showOnCard: true,
  })
})

it('removes an option and keeps the last one undeletable', async () => {
  const update = vi.fn<AttributePageDeps['update']>(async () => {})

  await mount(createDeps({ update }, listAttribute), vi.fn<() => void>())

  await page.getByRole('button', { name: 'Remove option 2' }).click()

  await expect.element(page.getByRole('textbox', { name: 'Option 2' })).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Remove option 1' })).toBeDisabled()

  await page.getByRole('button', { name: 'Save attribute' }).click()

  expect(update).toHaveBeenCalledWith({
    color: COLORS.amber,
    data: { listValues: [{ id: '1', name: 'Low' }], type: 'list' },
    icon: 'Tag',
    id: '7',
    isEnabled: true,
    name: 'Severity',
    showOnCard: true,
  })
})

it('offers one blank option for a list attribute without values', async () => {
  const attribute: Attribute = {
    ...listAttribute,
    data: { listValues: [], type: 'list' },
  }

  await mount(createDeps({}, attribute), vi.fn<() => void>())

  await expect.element(page.getByRole('textbox', { name: 'Option 1' })).toHaveValue('')
  await expect.element(page.getByRole('button', { name: 'Remove option 1' })).toBeDisabled()
})

it('keeps the form open and shows the validation message returned by the backend', async () => {
  const update = vi.fn<AttributePageDeps['update']>(async () => {
    throw new ApiError(400, 'Name is already taken.')
  })
  const onFinished = vi.fn<() => void>()

  await mount(createDeps({ update }), onFinished)

  await page.getByRole('button', { name: 'Save attribute' }).click()

  await expect.element(page.getByText('Name is already taken.')).toBeInTheDocument()
  expect(onFinished).not.toHaveBeenCalled()
})

it('deletes the attribute after confirmation', async () => {
  const deleteAttribute = vi.fn<AttributePageDeps['delete']>(async () => {})
  const onFinished = vi.fn<() => void>()
  vi.spyOn(window, 'confirm').mockReturnValue(true)

  await mount(createDeps({ delete: deleteAttribute }), onFinished)

  await page.getByRole('button', { name: 'Delete attribute' }).click()

  expect(deleteAttribute).toHaveBeenCalledWith({ id: '7' })
  expect(onFinished).toHaveBeenCalledTimes(1)
})

it('does not delete the attribute when confirmation is dismissed', async () => {
  const deleteAttribute = vi.fn<AttributePageDeps['delete']>(async () => {})
  vi.spyOn(window, 'confirm').mockReturnValue(false)

  await mount(createDeps({ delete: deleteAttribute }), vi.fn<() => void>())

  await page.getByRole('button', { name: 'Delete attribute' }).click()

  expect(deleteAttribute).not.toHaveBeenCalled()
})
