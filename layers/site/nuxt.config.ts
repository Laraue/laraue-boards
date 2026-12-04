import { defineNuxtConfig } from 'nuxt/config'

// Checkout pages: opened from a payment link, not something to find in search. The page itself already
// says noindex; this keeps it out of the sitemap too, so the sitemap lists only pages meant to be indexed.
const privatePaths = ['/pay', '/ru/pay']

// The public website: landing, comparison and legal pages.
export default defineNuxtConfig({
  routeRules: Object.fromEntries(
    privatePaths.map((path) => [path, { headers: { 'X-Robots-Tag': 'noindex, nofollow' } }]),
  ),
  sitemap: { exclude: privatePaths },
})
