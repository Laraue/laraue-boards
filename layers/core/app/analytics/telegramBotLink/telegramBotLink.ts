import { telegramBotUrl } from '../../constants/links'

// What Telegram accepts in a bot link's `start` parameter: A-Z a-z 0-9 _ -, up to 64 characters.
const maxStartLength = 64

// The campaign a visit came from: the landing link's `ref`, else its `utm_source` (the same order Identity's
// `SignUpSource.Resolve` uses), as Telegram accepts it. Null when there is none.
const readSource = (landingUrl: string): null | string => {
  let params: URLSearchParams
  try {
    params = new URL(landingUrl).searchParams
  } catch {
    return null
  }

  const raw = [params.get('ref'), params.get('utm_source')].find((value) => value?.trim())
  const source = (raw ?? '')
    .toLowerCase()
    .replaceAll(/[^a-z0-9_-]/g, '')
    .slice(0, maxStartLength)

  return source || null
}

// The bot link for a visitor who came to the landing by `landingUrl` (BRD-424): with the campaign as the `/start`
// parameter, so that the bot keeps it as the user's sign-up source (BRD-295); the plain link when there is none.
export const telegramBotLink = (landingUrl: null | string): string => {
  const source = landingUrl ? readSource(landingUrl) : null
  return source ? `${telegramBotUrl}?start=${source}` : telegramBotUrl
}
