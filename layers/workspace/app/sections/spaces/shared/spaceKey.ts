/**
 * A space key is three Latin letters, the prefix of its issue keys (TSK-12). The backend accepts
 * nothing else (BRD-398): the bot finds issue keys by Latin letters only. Either case is fine; the
 * key is saved uppercase.
 */
export const SPACE_KEY_LENGTH = 3

/** For the input's `pattern`, which matches the whole value. */
export const SPACE_KEY_PATTERN = '[A-Za-z]{3}'

const CYRILLIC: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
  ё: 'e',
  є: 'ye',
  і: 'i',
  ї: 'yi',
  ґ: 'g',
}

/**
 * The key a space name suggests, the same rule as the backend's `SpaceKey.FromName`: the first three
 * letters in Latin, uppercased. Cyrillic is transliterated ("Ромашка" → ROM), accents dropped
 * ("École" → ECO), other characters skipped ("3D Studio" → DST); one or two letters are padded with
 * X. A name with no letters suggests nothing.
 */
export const suggestSpaceKey = (name: string): string => {
  let letters = ''

  for (const character of name.toLowerCase()) {
    if (letters.length >= SPACE_KEY_LENGTH) {
      break
    }

    // Looked up before decomposing, which would turn "й" into "и" and a breve.
    const transliterated = CYRILLIC[character]
    letters +=
      transliterated ?? character.normalize('NFD').replaceAll(/[^a-z]/g, '')
  }

  if (!letters) {
    return ''
  }

  return letters.slice(0, SPACE_KEY_LENGTH).toUpperCase().padEnd(SPACE_KEY_LENGTH, 'X')
}
