import { assert, test } from 'vitest'

import { telegramBotUrl } from '../../constants/links'
import { telegramSignUpUrl } from './telegramSignUpUrl'

test.each(['googleads', 'googleads_en', 'yandexdirect'])(
  'passes %s to the bot as the start parameter',
  (source) => {
    assert.equal(
      telegramSignUpUrl(`https://boards.laraue.com/ru?utm_source=${source}&utm_medium=cpc`),
      `${telegramBotUrl}?start=${source}`,
    )
  },
)

test.each([
  'https://boards.laraue.com/',
  'https://boards.laraue.com/?utm_source=unknown',
  'https://boards.laraue.com/?ref=producthunt&utm_source=googleads',
  'invalid stored URL',
])('uses the plain bot link for %s', (url) => {
  assert.equal(telegramSignUpUrl(url), telegramBotUrl)
})
