---
title: API keys — connecting your own tools to Boards
seoTitle: API keys for your own tools
description: Create a long-lived API key from your organization profile to let scripts, CI, or AI agents like Claude authenticate as you. Covers creating, naming, and revoking keys.
seoDescription: Create a long-lived API key so scripts, CI or AI agents like Claude can act as you. Creating, naming and revoking keys.
keywords: [boards api key, boards personal access token, boards api authentication, boards mcp api key, revoke api key]
type: documentation
project: boards
order: 7
createdAt: 2026-09-23
updatedAt: 2026-10-28
---
An **API key** is a long-lived credential that lets something other than the web app or the Telegram bot act as you — a script, a CI job, or an AI agent like Claude connecting over [MCP](/documentation/integrations/mcp). No password, no login flow — just a key in a header.

A key isn't a separate, weaker identity. It can do exactly what you can do by hand, in the one organization it was created for — no more, no less. If you're later removed from that organization or lose a permission there, any key you made for it loses that access too, automatically.

## Creating a key

Open **Organization profile → API keys**. Type a name that reminds you what the key is for — "CI", "Claude MCP" — and click **Create key**.

The raw key is shown once, right after creation. Copy it now: Boards only ever stores its hash, so there's no way to reveal it again later. If you lose it, revoke it and create a new one.

![The API keys tab of the organization profile, showing existing keys and the create key form](https://laraue.com/static/images/blog/docs/laraue-boards/api-keys.jpg)

## Managing your keys

The API keys list shows, for each key:

- **Name** — whatever you typed when creating it
- **Key prefix** — the first few characters, enough to tell your keys apart without ever showing the full value again
- **Created** — when the key was made
- **Last used** — the last time it successfully authenticated a request, or blank if it never has

You only see and manage your own keys — not keys other members of the organization created. Revoked keys are hidden; turn on **Show revoked keys** to see them too.

A key can also be created for you: when you set up [boards-agent](/documentation/integrations/agent-hand-off#set-up-the-runner) and click **Allow** in the browser, Boards creates a key named after the agent and your computer, e.g. "Claude Code agent (MacBook)", and hands it straight to the runner. It's in the list like any other key; revoke it to disconnect that computer. Signing the runner in again replaces its key and revokes the old one.

## Revoking a key

Click **Revoke** next to any active key. This takes effect immediately: the next request made with that key is rejected. A revoked key shows **Revoked** in place of the Revoke button and can't be reactivated — create a new one instead.

## One key, one organization

A key is scoped to the organization you were in when you created it. If you work across several organizations — say, your Personal one and a team one — and want a tool to reach both, create a separate key in each.

## Related pages

- [Connecting Claude and other AI agents via MCP](/documentation/integrations/mcp)
- [Permissions management](/documentation/working-in-a-team/permissions)
