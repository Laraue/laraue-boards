import { fileURLToPath } from 'node:url'

import { defineNuxtConfig } from 'nuxt/config'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// The documentation: its pages, the server that renders the markdown, and the contracts between them.
export default defineNuxtConfig({
  // The articles (`content/`) are bundled with the server and read by `server/docs/useDocsCatalog`.
  nitro: {
    serverAssets: [{ baseName: 'docs', dir: here('./content') }],
  },
  routeRules: {
    '/en/documentation': { redirect: { statusCode: 301, to: '/documentation' } },
    '/en/documentation/**': { redirect: { statusCode: 301, to: '/documentation/**' } },
    // Removed with the coding agent.
    '/documentation/integrations/agent-hand-off': {
      redirect: { statusCode: 301, to: '/documentation/integrations/mcp' },
    },
    '/documentation/use-cases/delegate-issues-to-ai-agent': {
      redirect: { statusCode: 301, to: '/documentation/use-cases/ai-agent-backlog' },
    },
    '/ru/documentation/integrations/agent-hand-off': {
      redirect: { statusCode: 301, to: '/ru/documentation/integrations/mcp' },
    },
    '/ru/documentation/use-cases/delegate-issues-to-ai-agent': {
      redirect: { statusCode: 301, to: '/ru/documentation/use-cases/ai-agent-backlog' },
    },
    // Data for the pages and the sitemap, not pages themselves.
    '/docs-content/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/docs-sitemap-urls': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    // For LLMs and AI agents (see server/routes/llms*.txt), not for search results.
    '/llms-full.txt': { headers: { 'X-Robots-Tag': 'noindex' } },
    '/llms.txt': { headers: { 'X-Robots-Tag': 'noindex' } },
  },
  // The articles share one route, so their addresses come from the markdown files.
  sitemap: { sources: ['/docs-sitemap-urls'] },
})
