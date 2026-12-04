import { createError, defineEventHandler, getQuery, getRouterParam } from 'h3'

import { useDocsCatalog } from '../../../docs/useDocsCatalog'

export default defineEventHandler(async (event) => {
  const locale = getRouterParam(event, 'locale')
  if (locale !== 'en' && locale !== 'ru') {
    throw createError({ statusCode: 404 })
  }
  const { q } = getQuery(event)
  if (typeof q !== 'string' || q.length > 200) {
    throw createError({ statusCode: 400 })
  }
  const phrase = q.trim().toLowerCase()
  if (!phrase) {
    return []
  }

  const terms = [...new Set(phrase.split(/\s+/))]
  const catalog = await useDocsCatalog()
  return catalog
    .entries(locale)
    .flatMap(({ body, meta, path }) => {
      const title = meta.title.toLowerCase()
      const summary = [meta.description, ...meta.keywords].join(' ').toLowerCase()
      const content = body.toLowerCase()
      let score = title.includes(phrase) ? 12 : 0
      for (const term of terms) {
        if (title.includes(term)) {
          score += 8
        } else if (summary.includes(term)) {
          score += 4
        } else if (content.includes(term)) {
          score += 1
        } else {
          return []
        }
      }
      return [{ path, score, title: meta.title }]
    })
    .toSorted((a, b) => b.score - a.score)
    .map(({ path, title }) => ({ path, title }))
})
