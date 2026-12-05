/**
 * A space key is three Latin letters, the prefix of its issue keys (TSK-12). The backend accepts
 * nothing else (BRD-398): the bot finds issue keys by Latin letters only. Either case is fine; the
 * key is saved uppercase.
 */
export const SPACE_KEY_LENGTH = 3

/** For the input's `pattern`, which matches the whole value. */
export const SPACE_KEY_PATTERN = '[A-Za-z]{3}'

/**
 * The key a name suggests, the same rule as the backend's `SpaceKey.Suggest`: its first three Latin
 * letters, uppercased ("Acme Studio" → ACM, "3D Studio" → DST). A name with fewer ("Ромашка", "AI")
 * suggests nothing, and the key has to be typed.
 */
export const suggestSpaceKey = (name: string): string => {
  const letters = name.replaceAll(/[^A-Za-z]/g, '').slice(0, SPACE_KEY_LENGTH)

  return letters.length === SPACE_KEY_LENGTH ? letters.toUpperCase() : ''
}
