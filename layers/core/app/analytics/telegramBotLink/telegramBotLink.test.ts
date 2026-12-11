import { assert, test } from 'vitest'

import { telegramBotUrl } from '../../constants/links'
import { telegramBotLink } from './telegramBotLink'

test('puts the ref of the landing link into the start parameter', () => {
  assert.equal(
    telegramBotLink('https://boards.laraue.com/?ref=producthunt'),
    `${telegramBotUrl}?start=producthunt`,
  )
})

test('uses utm_source when there is no ref', () => {
  assert.equal(
    telegramBotLink('https://boards.laraue.com/ru?utm_source=habr&utm_medium=post'),
    `${telegramBotUrl}?start=habr`,
  )
})

test('prefers ref to utm_source', () => {
  assert.equal(
    telegramBotLink('https://boards.laraue.com/?utm_source=habr&ref=uneed'),
    `${telegramBotUrl}?start=uneed`,
  )
})

test('keeps only what Telegram accepts, in lower case', () => {
  assert.equal(
    telegramBotLink('https://boards.laraue.com/?ref=Product.Hunt%20%2F%20Top_1-x'),
    `${telegramBotUrl}?start=producthunttop_1-x`,
  )
})

test('cuts a long source to 64 characters', () => {
  const link = telegramBotLink(`https://boards.laraue.com/?ref=${'a'.repeat(100)}`)

  assert.equal(link, `${telegramBotUrl}?start=${'a'.repeat(64)}`)
})

test('falls back to ref when utm_source is blank', () => {
  assert.equal(
    telegramBotLink('https://boards.laraue.com/?utm_source=%20&ref=uneed'),
    `${telegramBotUrl}?start=uneed`,
  )
})

test.each([
  'https://boards.laraue.com/',
  'https://boards.laraue.com/?ref=',
  'https://boards.laraue.com/?ref=%2E%2E',
  'not a url',
  '',
  null,
])('is the plain link without a usable source: %s', (landingUrl) => {
  assert.equal(telegramBotLink(landingUrl), telegramBotUrl)
})
