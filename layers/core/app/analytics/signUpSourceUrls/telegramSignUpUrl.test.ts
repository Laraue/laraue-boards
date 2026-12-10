import { assert, test } from 'vitest'

import { telegramBotUrl } from '../../constants/links'
import { telegramSignUpUrl } from './telegramSignUpUrl'

test.each(['googleads', 'googleads_en', 'yandexdirect', 'Newsletter-2026', 'x'.repeat(64)])(
  'passes %s to the bot as the start parameter',
  (source) => {
    assert.equal(
      telegramSignUpUrl(`https://boards.laraue.com/ru?utm_source=${source}&utm_medium=cpc`),
      `${telegramBotUrl}?start=${source}`,
    )
  },
)

test('prefers ref over utm_source, matching web sign-up', () => {
  assert.equal(
    telegramSignUpUrl('https://boards.laraue.com/?ref=producthunt&utm_source=googleads'),
    `${telegramBotUrl}?start=producthunt`,
  )
})

test.each([
  'https://boards.laraue.com/',
  'https://boards.laraue.com/?utm_source=',
  'https://boards.laraue.com/?utm_source=example.com',
  'https://boards.laraue.com/?utm_source=source%26extra%3D1',
  `https://boards.laraue.com/?utm_source=${'x'.repeat(65)}`,
  'invalid stored URL',
])('uses the plain bot link for %s', (url) => {
  assert.equal(telegramSignUpUrl(url), telegramBotUrl)
})
