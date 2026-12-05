import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { ApiError } from '#infrastructure/api/request'
import { COLORS, DEFAULT_COLOR } from '#layers/workspace/app/shared/constants/colors'

import type { CreateOrganizationPageDeps } from './CreateOrganizationPage.deps'
import CreateOrganizationPage from './CreateOrganizationPage.vue'

const created = { organizationKey: 'acme-studio-AB12' }

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (
  create: CreateOrganizationPageDeps['create'],
  onCreated: (organizationKey: string) => void = vi.fn<(organizationKey: string) => void>(),
) => {
  currentWrapper = await mountSuspended(CreateOrganizationPage, {
    attachTo: document.body,
    props: { deps: { create }, onCreated },
  })
  return currentWrapper
}

const fillAndSubmit = async () => {
  await page.getByLabelText('Name').fill('Acme')
  await page.getByLabelText('Slug').fill('acme-studio')
  await page.getByRole('button', { name: 'Create organization' }).click()
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('submits the entered organization with the default color and reports success', async () => {
  const create = vi.fn<CreateOrganizationPageDeps['create']>(async () => created)
  const onCreated = vi.fn<(organizationKey: string) => void>()

  await mount(create, onCreated)

  await fillAndSubmit()

  expect(create).toHaveBeenCalledWith({
    color: DEFAULT_COLOR,
    name: 'Acme',
    slug: 'acme-studio',
  })
  expect(onCreated).toHaveBeenCalledWith('acme-studio-AB12')
})

it('submits the color picked from the palette', async () => {
  const create = vi.fn<CreateOrganizationPageDeps['create']>(async () => created)

  await mount(create)

  await page.getByRole('button', { name: 'Color' }).click()
  await page.getByRole('option', { name: 'Teal' }).click()
  await fillAndSubmit()

  expect(create).toHaveBeenCalledWith({
    color: COLORS.teal,
    name: 'Acme',
    slug: 'acme-studio',
  })
})

it('keeps the form open and shows the validation message returned by the backend', async () => {
  const create = vi.fn<CreateOrganizationPageDeps['create']>(async () => {
    throw new ApiError(400, 'Slug is already taken.')
  })
  const onCreated = vi.fn<(organizationKey: string) => void>()

  await mount(create, onCreated)

  await fillAndSubmit()

  await expect.element(page.getByText('Slug is already taken.')).toBeInTheDocument()
  expect(onCreated).not.toHaveBeenCalled()
})

it('accepts the slugs the backend accepts, the placeholder included', async () => {
  await mount(vi.fn<CreateOrganizationPageDeps['create']>(async () => created))

  const slug = page.getByLabelText('Slug')
  const placeholder = slug.element().getAttribute('placeholder') ?? ''
  expect(placeholder).not.toBe('')

  for (const value of [placeholder, 'acme-demo', 'acme2', 'studio-42-team']) {
    await slug.fill(value)
    await expect.element(slug).toBeValid()
  }
})

it('blocks the slugs the backend refuses without calling it', async () => {
  const create = vi.fn<CreateOrganizationPageDeps['create']>(async () => created)

  await mount(create)

  await page.getByLabelText('Name').fill('Acme')
  const slug = page.getByLabelText('Slug')

  for (const value of ['Acme', 'acme_demo', 'acme demo', '-acme', 'acme-', 'acme--demo']) {
    await slug.fill(value)
    await expect.element(slug).toBeInvalid()
    await page.getByRole('button', { name: 'Create organization' }).click()
  }

  expect(create).not.toHaveBeenCalled()
})

it('asks for the space key when the name has no three Latin letters to take it from', async () => {
  const create = vi.fn<CreateOrganizationPageDeps['create']>(async () => created)

  await mount(create)

  await page.getByLabelText('Name').fill('Acme')
  await expect.element(page.getByLabelText('Space key')).not.toBeInTheDocument()

  await page.getByLabelText('Name').fill('Ромашка')
  await page.getByLabelText('Slug').fill('romashka')
  await page.getByRole('button', { name: 'Create organization' }).click()
  expect(create).not.toHaveBeenCalled()

  await page.getByLabelText('Space key').fill('rom')
  await page.getByRole('button', { name: 'Create organization' }).click()

  expect(create).toHaveBeenCalledWith({
    color: DEFAULT_COLOR,
    name: 'Ромашка',
    slug: 'romashka',
    spaceKey: 'ROM',
  })
})
