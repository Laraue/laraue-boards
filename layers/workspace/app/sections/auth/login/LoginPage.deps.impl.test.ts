import { afterEach, assert, test, vi } from 'vitest'

import { createTestApiClient } from '#infrastructure/api/testApiClient'
import { loadTelegramMiniAppData } from '#layers/workspace/app/shared/utils/loadTelegramMiniAppData'

import { createLoginPageDeps } from './LoginPage.deps.impl'

vi.mock('#layers/workspace/app/shared/utils/loadTelegramMiniAppData', () => ({
  loadTelegramMiniAppData: vi.fn<typeof loadTelegramMiniAppData>(),
}))

afterEach(() => {
  vi.resetAllMocks()
})

test('sends the Google code with the two-letter browser language', async () => {
  const { client, requests } = createTestApiClient(() => new Response('token'))

  await createLoginPageDeps(client, () => null).loginViaGoogle({
    code: 'google-code',
    languageCode: 'ru-RU',
  })

  assert.deepEqual(await requests[0]!.json(), { code: 'google-code', languageCode: 'ru' })
})

test('sends no language when the browser reports none', async () => {
  const { client, requests } = createTestApiClient(() => new Response('token'))

  await createLoginPageDeps(client, () => null).loginViaGoogle({ code: 'google-code' })

  assert.deepEqual(await requests[0]!.json(), { code: 'google-code', languageCode: null })
})

test('signs in with an email and a password', async () => {
  const { client, requests } = createTestApiClient(() => new Response('token'))

  assert.equal(
    await createLoginPageDeps(client, () => null).loginViaPassword({
      email: 'review@laraue.com',
      password: 'review-password',
    }),
    true,
  )
  assert.deepEqual(await requests[0]!.json(), {
    email: 'review@laraue.com',
    password: 'review-password',
  })
})

test('resolves false when the email or password is wrong', async () => {
  const { client } = createTestApiClient(() => new Response(null, { status: 401 }))

  assert.equal(
    await createLoginPageDeps(client, () => null).loginViaPassword({
      email: 'review@laraue.com',
      password: 'wrong-password',
    }),
    false,
  )
})

test('sends Telegram mini app data', async () => {
  vi.mocked(loadTelegramMiniAppData).mockResolvedValue('init-data')
  const { client, requests } = createTestApiClient(() => new Response('user-token'))

  assert.equal(await createLoginPageDeps(client, () => null).loginViaTelegramMiniApp(), true)
  assert.deepEqual(await requests[0]!.json(), { initData: 'init-data' })
})

test('does not call the API outside Telegram', async () => {
  const { client, requests } = createTestApiClient()

  assert.equal(await createLoginPageDeps(client, () => null).loginViaTelegramMiniApp(), false)
  assert.equal(requests.length, 0)
})

test('sends the first page and the referring site as they were with every sign-in', async () => {
  const { client, requests } = createTestApiClient(() => new Response('token'))
  const signUpSourceUrls = {
    landingUrl: 'https://boards.laraue.com/?ref=producthunt',
    referrer: 'https://t.me/',
  }
  vi.mocked(loadTelegramMiniAppData).mockResolvedValue('init-data')
  const deps = createLoginPageDeps(client, () => signUpSourceUrls)

  await deps.loginViaGoogle({ code: 'code' })
  await deps.loginViaTelegramMiniApp()
  await deps.loginViaTelegramWidget({ auth_date: 1, first_name: 'Ada', hash: 'hash', id: 7 })

  const [google, miniApp, widget] = await Promise.all(requests.map((request) => request.json()))
  assert.include(google, {
    signUpLandingUrl: signUpSourceUrls.landingUrl,
    signUpReferrer: signUpSourceUrls.referrer,
  })
  assert.include(miniApp, {
    signUpLandingUrl: signUpSourceUrls.landingUrl,
    signUpReferrer: signUpSourceUrls.referrer,
  })
  assert.include(widget, {
    sign_up_landing_url: signUpSourceUrls.landingUrl,
    sign_up_referrer: signUpSourceUrls.referrer,
  })
})
