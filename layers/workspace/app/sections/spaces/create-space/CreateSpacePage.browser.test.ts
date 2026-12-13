import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { ApiError } from '#infrastructure/api/request'

import type { CreateSpacePageDeps } from './CreateSpacePage.deps'
import CreateSpacePage from './CreateSpacePage.vue'

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (
  create: CreateSpacePageDeps['create'],
  onCreated: (spaceKey: string) => void,
) => {
  currentWrapper = await mountSuspended(CreateSpacePage, {
    attachTo: document.body,
    props: { deps: { create }, onCreated },
  })
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('submits the entered space and reports its key', async () => {
  const create = vi.fn<CreateSpacePageDeps['create']>(async () => 'WEB')
  const onCreated = vi.fn<(spaceKey: string) => void>()

  await mount(create, onCreated)
  await page.getByLabelText('Name').fill('Product')
  await page.getByLabelText('Key').fill('web')
  await page.getByRole('button', { name: 'Create space' }).click()

  expect(create).toHaveBeenCalledWith({
    color: '#4774d4',
    icon: 'Stack',
    key: 'WEB',
    name: 'Product',
  })
  expect(onCreated).toHaveBeenCalledWith('WEB')
})

it('suggests the key from the name until the user types one', async () => {
  await mount(vi.fn<CreateSpacePageDeps['create']>(), vi.fn<(spaceKey: string) => void>())
  const key = page.getByLabelText('Key')

  await page.getByLabelText('Name').fill('Acme')
  await expect.element(key).toHaveValue('ACM')

  // No three Latin letters to take the key from: it is left to type.
  await page.getByLabelText('Name').fill('Ромашка')
  await expect.element(key).toHaveValue('')

  await key.fill('flw')
  await page.getByLabelText('Name').fill('Flowers')
  await expect.element(key).toHaveValue('FLW')

  // Cleared, it follows the name again.
  await key.fill('')
  await page.getByLabelText('Name').fill('Garden')
  await expect.element(key).toHaveValue('GAR')
})

it('does not submit a key that is not three Latin letters', async () => {
  const create = vi.fn<CreateSpacePageDeps['create']>(async () => 'ROM')

  await mount(create, vi.fn<(spaceKey: string) => void>())
  await page.getByLabelText('Name').fill('Ромашка')
  await page.getByLabelText('Key').fill('РОМ')
  await page.getByRole('button', { name: 'Create space' }).click()

  expect(create).not.toHaveBeenCalled()
})

it('keeps the form open and shows a backend validation message', async () => {
  const create = vi
    .fn<CreateSpacePageDeps['create']>()
    .mockRejectedValue(new ApiError(400, 'Key is already taken.'))
  const onCreated = vi.fn<(spaceKey: string) => void>()

  await mount(create, onCreated)
  await page.getByLabelText('Name').fill('Product')
  await page.getByLabelText('Key').fill('pro')
  await page.getByRole('button', { name: 'Create space' }).click()

  await expect.element(page.getByText('Key is already taken.')).toBeInTheDocument()
  expect(onCreated).not.toHaveBeenCalled()
})
