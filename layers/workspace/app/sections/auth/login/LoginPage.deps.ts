import type { GoogleSignInButtonDeps } from '#layers/workspace/app/sections/auth/shared/components/GoogleSignInButton/GoogleSignInButton.deps'
import type { TelegramSignInButtonDeps } from '#layers/workspace/app/sections/auth/shared/components/TelegramSignInButton/TelegramSignInButton.deps'
import type { TelegramUser } from '#layers/workspace/app/sections/auth/shared/components/TelegramSignInButton/TelegramSignInButton.types'

export type LoginPageDeps = {
  googleSignInButton: GoogleSignInButtonDeps
  loginViaGoogle: (input: { code: string; languageCode?: string }) => Promise<void>
  // App review accounts only (BRD-383). Resolves false for a wrong email or password.
  loginViaPassword: (input: { email: string; password: string }) => Promise<boolean>
  // Resolves false outside a Telegram Mini App, where there is nothing to sign in with.
  loginViaTelegramMiniApp: () => Promise<boolean>
  loginViaTelegramWidget: (input: TelegramUser) => Promise<void>
  telegramSignInButton: TelegramSignInButtonDeps
}
