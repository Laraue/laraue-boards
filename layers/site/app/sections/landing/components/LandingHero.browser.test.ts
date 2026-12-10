import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it } from 'vitest'

import { signUpSourceUrlsStorageKey } from '#layers/core/app/analytics/signUpSourceUrls/signUpSourceUrls'

import LandingHero from './LandingHero.vue'

let wrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

afterEach(() => {
  wrapper?.unmount()
  localStorage.removeItem(signUpSourceUrlsStorageKey)
})

it('carries the first paid visit into Telegram after navigating to the English landing page', async () => {
  localStorage.setItem(
    signUpSourceUrlsStorageKey,
    JSON.stringify({
      landingUrl: 'https://boards.laraue.com/ru?utm_source=yandexdirect',
      referrer: null,
    }),
  )

  wrapper = await mountSuspended(LandingHero, { route: '/' })

  expect(wrapper.get('a.telegram-action').attributes('href')).toBe(
    'https://t.me/msgboard_bot?start=yandexdirect',
  )
})
