---
title: Connecting Claude and other AI agents via MCP
seoTitle: Connect Claude and AI agents via MCP
description: Connect Claude, Claude Code, Codex or Cursor to Laraue Boards over the remote MCP server, by signing in or with an API key. Step-by-step setup for each client, and what the agent can do — list, view, create, edit, delete, and comment on issues, scoped to your own permissions.
seoDescription: Connect Claude, Claude Code, Codex or Cursor to Laraue Boards over MCP, by signing in or with an API key. Setup for each client.
keywords: [boards mcp server, claude mcp connector, model context protocol boards, connect claude to boards, connect claude code to task tracker, claude code mcp server setup, cursor mcp server, codex mcp server, ai agent project management, remote mcp connector]
type: documentation
project: boards
order: 8
createdAt: 2026-09-23
updatedAt: 2026-12-07
---
Laraue Boards runs a remote **MCP** (Model Context Protocol) server, so an AI agent like Claude can work with your issues directly — listing them, opening one, moving it between statuses, or leaving a comment — without you copying anything back and forth by hand.

## Sign in or use an API key

You need a Laraue Boards account. The server address is the same for every client:

```text
https://boards.laraue.com/boards-mcp/mcp
```

There are two ways to connect to it:

- **Sign in (OAuth)** — for Claude, Claude Code and Codex. The client opens Boards in the browser, you choose the organization and click **Allow**. There is nothing to copy: Boards creates a key for that client on its own.
- **API key** — for Cursor, scripts and any other MCP client, or if you simply prefer it. Create an [API key](/documentation/integrations/api-keys) in **Organization profile → API keys** and send it in the `X-Api-Key` request header.

This is what Boards shows when a client asks you to sign in, here for Claude Code:

![The Boards consent screen for Claude Code: an organization picker with Allow and Deny buttons](https://laraue.com/static/images/blog/docs/laraue-boards/boards-oauth-consent-en.png)

## Connecting in Claude

Laraue Boards is published in Claude's connector directory, which is the easiest way to connect on the web and on desktop. Open **Settings → Connectors**, browse the directory, find **Laraue Boards** and click **Connect**. Claude opens Boards: sign in if you aren't yet, choose the organization and click **Allow**.

A connector you added this way also shows up in Claude Code when you're signed in there with the same Claude account.

### Adding it as a custom connector

Use this if you want to connect with an API key, or need a second connection for another organization. Add a **custom connector** with the server address above.

Claude detects how Boards signs clients in. To sign in, keep what it marks as **Detected**: **Sign in now** under **Authentication** and **Use Claude's published identity** under **OAuth client**, leave the request headers empty, and click **Add**.

To use an API key, choose **No sign-in** under **Authentication** and add a request header:

- **Header**: `X-Api-Key` set to your API key

![Adding the Laraue Boards MCP connector in Claude, with the server URL and X-Api-Key header](https://laraue.com/static/images/blog/docs/laraue-boards/claude-mcp-connector-setup.jpg)

## Connecting Claude Code

Run this once in a terminal:

```bash
claude mcp add --transport http boards https://boards.laraue.com/boards-mcp/mcp
```

This only saves the server: it doesn't open the browser or ask you to sign in yet. To sign in, run:

```bash
claude mcp login boards
```

Or type `/mcp` inside Claude Code, select `boards` and authenticate. Either way the browser opens Boards, where you choose the organization and click **Allow**.

By default the server is added for the current project only. Add `--scope user` to make it available in every project.

To connect with an API key instead, pass it as a header:

```bash
claude mcp add --transport http boards https://boards.laraue.com/boards-mcp/mcp \
  --header "X-Api-Key: YOUR_API_KEY"
```

With `--scope project` the server goes into the project's `.mcp.json`, which then includes the key — keep that file out of version control.

## Connecting Codex

Add the server, then sign in:

```bash
codex mcp add boards --url https://boards.laraue.com/boards-mcp/mcp
```

```bash
codex mcp login boards
```

The browser opens Boards, where you choose the organization and click **Allow**. The Codex CLI, the Codex IDE extension and the ChatGPT desktop app share this configuration, so you set it up once.

To use an API key instead, add this to `~/.codex/config.toml` and skip the commands above:

```toml
[mcp_servers.boards]
url = "https://boards.laraue.com/boards-mcp/mcp"
env_http_headers = { "X-Api-Key" = "BOARDS_API_KEY" }
```

`BOARDS_API_KEY` is the name of an environment variable holding your key, so the key itself never sits in the file.

## Connecting Cursor and other clients

Add the server to `.cursor/mcp.json` in your project, or to `~/.cursor/mcp.json` for every project:

```json
{
  "mcpServers": {
    "boards": {
      "url": "https://boards.laraue.com/boards-mcp/mcp",
      "headers": {
        "X-Api-Key": "${env:BOARDS_API_KEY}"
      }
    }
  }
}
```

Set `BOARDS_API_KEY` in your shell environment, so the key never sits in the file.

Any other client that supports remote MCP servers over HTTP connects the same way: give it the server address and the `X-Api-Key` header. Laraue Boards is also listed on the [official MCP Registry](https://registry.modelcontextprotocol.io) as `com.laraue/boards`, so a client that can browse the registry can find it there.

## Connecting more than one organization

One connection works in one organization. To use the agent with, for example, your personal organization and your company's, connect the server twice under different names and choose a different organization each time you allow it:

```bash
claude mcp add --transport http boards-personal https://boards.laraue.com/boards-mcp/mcp
claude mcp add --transport http boards-work https://boards.laraue.com/boards-mcp/mcp
```

Sign in to each of them with `claude mcp login` and its name, or from `/mcp`. The agent sees both servers and their tools side by side, and you can tell it which one to use ("in boards-work, create an issue…"). In Claude, add a second custom connector with another name in the same way. In Codex, add the server under two names too and run `codex mcp login` for each. With API keys, give each connection the key of its own organization.

Once connected, see [A backlog for AI-assisted development](/documentation/use-cases/ai-agent-backlog) for what to ask the agent.

## What the agent can do

Every action runs with your own permissions, live — the agent can't do anything in an organization that you couldn't do yourself there, and it can't act at all once the API key behind its connection is revoked.

- **Issues** — list and filter issues, view one in full detail, create a new one (with a title), edit its title, content or assignee, move it to a different status (keeping or dropping the values of attributes the new board doesn't use), or delete it
- **Comments** — add a comment to an issue, or edit one you wrote, with files attached (e.g. a report or config)
- **Organization structure** — look up spaces (with a space's [description and links](/documentation/concepts/spaces#description-and-links)), statuses, custom attributes (all of them, or only those a board uses), and members, so the agent can resolve names to the right ids on its own
- **Attachments** — attach images and documents to issues and comments, and read them back: an image as an image, Markdown, TXT and JSON as text, PDF and Word as a file — see [Attachments](/documentation/features/media#what-you-can-attach) for formats and limits
- **Issue links** — link issues (blocks, relates to, duplicates), remove a link, and leave blocked issues out when looking for work to start — see [Issue links](/documentation/features/issue-links)

The agent only offers actions you're actually allowed to take — for example, it won't suggest deleting an issue in a space where you don't have delete permission.

## Revoking access

Every connection works through an API key: the one you created, or one Boards created when the client signed in, named after the client — for example `Claude (claude.ai)`, `Claude Code (claude.ai)` or `Codex (chatgpt.com)`. Revoke it from **Organization profile → API keys** at any time, and the agent immediately loses the ability to reach that organization — the same as revoking any other key.

## Related pages

- [A backlog for AI-assisted development](/documentation/use-cases/ai-agent-backlog) — connecting your agent, and what to ask the agent
- [API keys — connecting your own tools to Boards](/documentation/integrations/api-keys)
- [Permissions management](/documentation/working-in-a-team/permissions)
