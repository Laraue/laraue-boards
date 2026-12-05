import { expect, test } from 'vitest'

import { SPACE_KEY_PATTERN, suggestSpaceKey } from './spaceKey'

test.each([
  ['Acme Studio', 'ACM'],
  ['3D Studio', 'DST'],
  ['a-b c', 'ABC'],
  ['École', 'COL'],
])('suggests %s → %s, as the backend does', (name, key) => {
  expect(suggestSpaceKey(name)).toBe(key)
  expect(new RegExp(`^${SPACE_KEY_PATTERN}$`).test(key)).toBe(true)
})

test.each(['Ромашка', 'AI', '123 !!!', ''])(
  'suggests nothing for %s, with fewer than three Latin letters',
  (name) => {
    expect(suggestSpaceKey(name)).toBe('')
  },
)

test.each([
  ['abc', true],
  ['ABC', true],
  ['AB', false],
  ['AB1', false],
  ['АБВ', false],
])('the key pattern takes %s: %s', (key, valid) => {
  expect(new RegExp(`^${SPACE_KEY_PATTERN}$`).test(key)).toBe(valid)
})
