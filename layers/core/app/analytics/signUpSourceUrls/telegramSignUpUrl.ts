import { telegramBotUrl } from '../../constants/links'

const campaignSources = new Set(['googleads', 'googleads_en', 'yandexdirect'])

export const telegramSignUpUrl = (landingUrl: string): string => {
  let params: URLSearchParams
  try {
    params = new URL(landingUrl).searchParams
  } catch {
    return telegramBotUrl
  }
  const source = params.get('ref')?.trim() || params.get('utm_source')?.trim()
  return source && campaignSources.has(source)
    ? `${telegramBotUrl}?start=${source}`
    : telegramBotUrl
}
