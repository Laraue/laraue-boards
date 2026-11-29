import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import type { GoogleSignInButtonDeps } from '#layers/workspace/app/sections/auth/shared/components/GoogleSignInButton/GoogleSignInButton.deps'
import type { TelegramSignInButtonDeps } from '#layers/workspace/app/sections/auth/shared/components/TelegramSignInButton/TelegramSignInButton.deps'
import type { TelegramUser } from '#layers/workspace/app/sections/auth/shared/components/TelegramSignInButton/TelegramSignInButton.types'

import type { LoginPageDeps } from './LoginPage.deps'
import LoginPage from './LoginPage.vue'

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const googleSignInButtonDeps = (code = 'google-code'): GoogleSignInButtonDeps => ({
  loadGoogleSignIn: async () => ({ open: async () => code }),
})

const telegramSignInButtonDeps = (user?: TelegramUser): TelegramSignInButtonDeps => ({
  loadTelegramSignIn: async () => ({ open: async () => user }),
})

const mount = async (
  deps: LoginPageDeps,
  onLoggedIn: () => void,
  googleClientId = '',
  passwordSignIn = false,
) => {
  currentWrapper = await mountSuspended(LoginPage, {
    attachTo: document.body,
    props: { deps, googleClientId, onLoggedIn, passwordSignIn, telegramBotId: '123456' },
    route: '/login',
  })
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('continues automatically after a Telegram mini app sign-in', async () => {
  const onLoggedIn = vi.fn<() => void>()

  await mount(
    {
      googleSignInButton: googleSignInButtonDeps(),
      loginViaGoogle: vi.fn<LoginPageDeps['loginViaGoogle']>(),
      loginViaPassword: vi.fn<LoginPageDeps['loginViaPassword']>(),
      loginViaTelegramMiniApp: vi.fn<LoginPageDeps['loginViaTelegramMiniApp']>(async () => true),
      loginViaTelegramWidget: vi.fn<LoginPageDeps['loginViaTelegramWidget']>(),
      telegramSignInButton: telegramSignInButtonDeps(),
    },
    onLoggedIn,
  )

  await vi.waitFor(() => expect(onLoggedIn).toHaveBeenCalledOnce())
})

it('sends the user returned by the Telegram widget', async () => {
  const loginViaTelegramWidget = vi.fn<LoginPageDeps['loginViaTelegramWidget']>(async () => {})
  const onLoggedIn = vi.fn<() => void>()
  const user: TelegramUser = { auth_date: 123, first_name: 'Ada', hash: 'signed', id: 42 }

  await mount(
    {
      googleSignInButton: googleSignInButtonDeps(),
      loginViaGoogle: vi.fn<LoginPageDeps['loginViaGoogle']>(),
      loginViaPassword: vi.fn<LoginPageDeps['loginViaPassword']>(),
      loginViaTelegramMiniApp: vi.fn<LoginPageDeps['loginViaTelegramMiniApp']>(async () => false),
      loginViaTelegramWidget,
      telegramSignInButton: telegramSignInButtonDeps(user),
    },
    onLoggedIn,
  )
  await page.getByRole('button', { name: 'Continue with Telegram' }).click()

  await vi.waitFor(() => expect(loginViaTelegramWidget).toHaveBeenCalledWith(user))
  expect(onLoggedIn).toHaveBeenCalledOnce()
})

it('signs in with the authorization code returned by Google', async () => {
  const loginViaGoogle = vi.fn<LoginPageDeps['loginViaGoogle']>(async () => {})
  const onLoggedIn = vi.fn<() => void>()

  await mount(
    {
      googleSignInButton: googleSignInButtonDeps(),
      loginViaGoogle,
      loginViaPassword: vi.fn<LoginPageDeps['loginViaPassword']>(),
      loginViaTelegramMiniApp: vi.fn<LoginPageDeps['loginViaTelegramMiniApp']>(async () => false),
      loginViaTelegramWidget: vi.fn<LoginPageDeps['loginViaTelegramWidget']>(),
      telegramSignInButton: telegramSignInButtonDeps(),
    },
    onLoggedIn,
    'test-client-id.apps.googleusercontent.com',
  )
  await page.getByRole('button', { name: 'Continue with Google' }).click()

  await vi.waitFor(() =>
    expect(loginViaGoogle).toHaveBeenCalledWith({
      code: 'google-code',
      languageCode: navigator.language,
    }),
  )
  expect(onLoggedIn).toHaveBeenCalledOnce()
})

it('links the privacy policy under the sign-in buttons', async () => {
  await mount(
    {
      googleSignInButton: googleSignInButtonDeps(),
      loginViaGoogle: vi.fn<LoginPageDeps['loginViaGoogle']>(),
      loginViaPassword: vi.fn<LoginPageDeps['loginViaPassword']>(),
      loginViaTelegramMiniApp: vi.fn<LoginPageDeps['loginViaTelegramMiniApp']>(async () => false),
      loginViaTelegramWidget: vi.fn<LoginPageDeps['loginViaTelegramWidget']>(),
      telegramSignInButton: telegramSignInButtonDeps(),
    },
    vi.fn<() => void>(),
  )

  await expect
    .element(page.getByText(/^By logging in, you confirm that you have read the/))
    .toBeInTheDocument()
  await expect
    .element(page.getByRole('link', { name: 'Privacy policy' }))
    .toHaveAttribute('href', 'https://laraue.com/privacy')
})

const passwordDeps = (loginViaPassword: LoginPageDeps['loginViaPassword']): LoginPageDeps => ({
  googleSignInButton: googleSignInButtonDeps(),
  loginViaGoogle: vi.fn<LoginPageDeps['loginViaGoogle']>(),
  loginViaPassword,
  loginViaTelegramMiniApp: vi.fn<LoginPageDeps['loginViaTelegramMiniApp']>(async () => false),
  loginViaTelegramWidget: vi.fn<LoginPageDeps['loginViaTelegramWidget']>(),
  telegramSignInButton: telegramSignInButtonDeps(),
})

const fillPasswordForm = async (password: string) => {
  await page.getByLabelText('Email').fill(' review@laraue.com ')
  await page.getByLabelText('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

it('hides the email and password form on the normal login page', async () => {
  await mount(passwordDeps(vi.fn<LoginPageDeps['loginViaPassword']>()), vi.fn<() => void>())

  await expect.element(page.getByRole('button', { name: 'Continue with Telegram' })).toBeVisible()
  await expect.element(page.getByLabelText('Password')).not.toBeInTheDocument()
})

it('signs a review account in with its email and password', async () => {
  const loginViaPassword = vi.fn<LoginPageDeps['loginViaPassword']>(async () => true)
  const onLoggedIn = vi.fn<() => void>()

  await mount(passwordDeps(loginViaPassword), onLoggedIn, '', true)
  await fillPasswordForm('review-password')

  await vi.waitFor(() =>
    expect(loginViaPassword).toHaveBeenCalledWith({
      email: 'review@laraue.com',
      password: 'review-password',
    }),
  )
  expect(onLoggedIn).toHaveBeenCalledOnce()
})

it('says the email or password is wrong when the API rejects them', async () => {
  const onLoggedIn = vi.fn<() => void>()

  await mount(
    passwordDeps(vi.fn<LoginPageDeps['loginViaPassword']>(async () => false)),
    onLoggedIn,
    '',
    true,
  )
  await fillPasswordForm('wrong-password')

  await expect.element(page.getByText('Invalid email or password.')).toBeVisible()
  expect(onLoggedIn).not.toHaveBeenCalled()
})
