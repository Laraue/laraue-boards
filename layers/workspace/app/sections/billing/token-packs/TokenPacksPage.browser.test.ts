import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { useRuntimeConfig } from '#app'

import type { TokenPacksPageDeps } from './TokenPacksPage.deps'
import TokenPacksPage from './TokenPacksPage.vue'

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

const createDeps = (
  overrides: Partial<TokenPacksPageDeps> = {},
  canPay = true,
): TokenPacksPageDeps => ({
  getTokenPacks: vi.fn<TokenPacksPageDeps['getTokenPacks']>(async () => [
    {
      currencyCode: 'USD',
      expirationMonths: 6,
      formattedPrice: '3$',
      id: 'small-id',
      title: 'Small',
      tokens: 100_000,
    },
  ]),
  startCheckout: vi.fn<TokenPacksPageDeps['startCheckout']>(async () => ({
    url: 'about:blank#checkout',
  })),
  view: vi.fn<TokenPacksPageDeps['view']>(async () => ({
    canPay,
  })),
  ...overrides,
})

const mountPage = async (
  deps: TokenPacksPageDeps,
  onPay: (url: string) => void = vi.fn<(url: string) => void>(),
) => {
  currentWrapper = await mountSuspended(TokenPacksPage, {
    attachTo: document.body,
    props: { backTo: '/organizations/acme-ab12/account/plan', deps, onPay },
    route: '/organizations/acme-ab12/account/plan/tokens',
  })
}

it('lists the token packs with their tokens, expiry and price', async () => {
  await mountPage(createDeps())

  await expect.element(page.getByText('Small', { exact: true })).toBeVisible()
  await expect.element(page.getByText('3$', { exact: true })).toBeVisible()
  await expect.element(page.getByText('100,000 tokens')).toBeVisible()
  await expect.element(page.getByText('Valid for 6 months')).toBeVisible()
})

it('asks to accept the offer in a dialog before paying for the selected pack', async () => {
  const deps = createDeps()
  const onPay = vi.fn<(url: string) => void>()
  await mountPage(deps, onPay)

  await page.getByRole('button', { name: 'Select this pack' }).click()

  await expect.element(page.getByRole('dialog')).toBeVisible()
  const pay = page.getByRole('button', { name: 'Pay 3$' })
  await expect.element(pay).toBeDisabled()
  expect(deps.startCheckout).not.toHaveBeenCalled()

  await page.getByRole('checkbox').click()
  await pay.click()

  await vi.waitFor(() =>
    expect(deps.startCheckout).toHaveBeenCalledWith({
      currencyCode: 'USD',
      itemId: 'small-id',
      kind: 'TokenPack',
    }),
  )
  await vi.waitFor(() => expect(onPay).toHaveBeenCalledWith('about:blank#checkout'))
})

it('does not let a member who is not the owner pay', async () => {
  await mountPage(createDeps({}, false))

  await expect
    .element(page.getByText('Only the organization owner can pay for tokens.'))
    .toBeVisible()
  await expect.element(page.getByRole('button', { name: 'Select this pack' })).toBeDisabled()
})

it('says there are no packs when none can be loaded', async () => {
  await mountPage(
    createDeps({ getTokenPacks: vi.fn<TokenPacksPageDeps['getTokenPacks']>(async () => []) }),
  )

  await expect.element(page.getByText('There are no token packs to buy yet.')).toBeVisible()
})

it('links back to the plan', async () => {
  await mountPage(createDeps())

  await expect
    .element(page.getByRole('link', { name: 'Back to the plan' }))
    .toHaveAttribute('href', '/organizations/acme-ab12/account/plan')
})

it('keeps prices visible and disables purchases while payments are unavailable', async () => {
  const config = useRuntimeConfig().public
  const token = config.paddleClientToken
  config.paddleClientToken = ''
  try {
    await mountPage(createDeps())
    await expect.element(page.getByText('Small', { exact: true })).toBeVisible()
    await expect.element(page.getByText('Payments are temporarily unavailable.')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Select this pack' })).toBeDisabled()
  } finally {
    config.paddleClientToken = token
  }
})
