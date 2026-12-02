import { mountSuspended } from '@nuxt/test-utils/runtime'
import { expect, it, vi } from 'vitest'

import { useRuntimeConfig } from '#app'
import PayPage from '#layers/site/app/pages/pay.vue'

import type { PaddleCheckout } from './loadPaddle'

it('reopens the transaction on a return visit with the existing Paddle instance', async () => {
  const config = useRuntimeConfig().public
  const previousToken = config.paddleClientToken
  const paddle = {
    Checkout: { open: vi.fn<PaddleCheckout['Checkout']['open']>() },
    Environment: { set: vi.fn<PaddleCheckout['Environment']['set']>() },
    Initialize: vi.fn<PaddleCheckout['Initialize']>(() => {
      paddle.Initialized = true
    }),
    Initialized: false,
    Update: vi.fn<PaddleCheckout['Update']>(),
  }
  vi.stubGlobal('Paddle', paddle)
  config.paddleClientToken = 'test_checkout'
  const mountCheckout = (id: string) => mountSuspended(PayPage, { route: '/pay?_ptxn=' + id })
  let wrapper
  try {
    wrapper = await mountCheckout('txn_first')
    await vi.waitFor(() => expect(paddle.Initialize).toHaveBeenCalledTimes(1))
    expect(paddle.Checkout.open).not.toHaveBeenCalled()
    wrapper.unmount()
    wrapper = undefined
    wrapper = await mountCheckout('txn_second')
    await vi.waitFor(() =>
      expect(paddle.Checkout.open).toHaveBeenCalledWith({
        settings: { locale: 'en' },
        transactionId: 'txn_second',
      }),
    )
    expect(paddle.Update).toHaveBeenCalledTimes(1)
    expect(paddle.Initialize).toHaveBeenCalledTimes(1)
  } finally {
    wrapper?.unmount()
    config.paddleClientToken = previousToken
    vi.unstubAllGlobals()
  }
})
