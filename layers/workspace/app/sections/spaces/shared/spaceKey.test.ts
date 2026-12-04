import { expect, test } from 'vitest'

import { SPACE_KEY_PATTERN, suggestSpaceKey } from './spaceKey'

test.each([
  ['Acme Studio', 'ACM'],
  ['Ромашка', 'ROM'],
  ['Жук', 'ZHU'],
  ['Йога', 'YOG'],
  ['École', 'ECO'],
  ['3D Studio', 'DST'],
  ['AI', 'AIX'],
  ['Я', 'YAX'],
])('suggests %s → %s, as the backend does', (name, key) => {
  expect(suggestSpaceKey(name)).toBe(key)
  expect(new RegExp(`^${SPACE_KEY_PATTERN}$`).test(key)).toBe(true)
})

test('suggests nothing for a name without letters', () => {
  expect(suggestSpaceKey('')).toBe('')
  expect(suggestSpaceKey('123 !!!')).toBe('')
})

test.each([
  ['abc', true],
  ['ABC', true],
  ['AB', false],
  ['AB1', false],
  ['АБВ', false],
])('the key pattern takes %s: %s', (key, valid) => {
  expect(new RegExp(`^${SPACE_KEY_PATTERN}$`).test(key)).toBe(valid)
})
