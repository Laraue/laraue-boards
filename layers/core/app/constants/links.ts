import type { Locale } from '../i18n/translator'

export const telegramBotUrl = 'https://t.me/msgboard_bot'
export const githubRepositoryUrl = 'https://github.com/Laraue/Laraue.Apps.Boards'
export const productHuntUrl =
  'https://www.producthunt.com/products/laraue-boards?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-laraue-boards'
export const productHuntBadgeUrl =
  'https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1347350&theme=neutral'

// The link preview of the public pages (1200×630), with the text in each language.
export const previewImageUrl: Record<Locale, string> = {
  en: 'https://static.laraue.com/images/boards/boards-preview-en.png',
  ru: 'https://static.laraue.com/images/boards/boards-preview-ru.png',
}

// What the preview image says, for its alt text: the same image on every public page, so the same alt.
export const previewImageAlt: Record<Locale, string> = {
  en: 'Laraue Boards — task tracker for tiny teams that live in Telegram',
  ru: 'Laraue Boards — трекер задач для небольших команд в Telegram',
}

// A page of laraue.com, the company's separate website. It is not part of this Nuxt app, so
// `useLocalePath` cannot build it; laraue.com uses the same convention: English at the root,
// Russian under /ru.
export const laraueWebsiteUrl = (locale: Locale, path: string): string =>
  `https://laraue.com${locale === 'ru' ? '/ru' : ''}${path}`
