import { telegramBotUrl } from '../../constants/links'

const telegramStartPayloadPattern = /^[A-Za-z0-9_-]{1,64}$/

export const telegramSignUpUrl = (landingUrl: string): string => {
  let params: URLSearchParams
  try {
    params = new URL(landingUrl).searchParams
  } catch {
    return telegramBotUrl
  }
  const source = params.get('ref')?.trim() || params.get('utm_source')?.trim()
  return source && telegramStartPayloadPattern.test(source)
    ? `${telegramBotUrl}?start=${source}`
    : telegramBotUrl
}
