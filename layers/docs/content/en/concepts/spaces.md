---
title: Spaces — grouping boards by project or team
description: Spaces in Laraue Boards let you group related boards together under one label. Use spaces to separate client work, products, or departments without creating separate accounts.
seoDescription: Spaces group related boards under one label. Separate client work, products or departments without creating separate accounts.
keywords: [project grouping kanban, workspace telegram boards, organize boards by project, multi-project task tracker]
type: documentation
project: boards
order: 3
createdAt: 2026-04-22
updatedAt: 2026-12-05
---

A Space is a label that groups related boards together. If you work on multiple products, clients, or areas, spaces keep your navigation clean by letting you focus on one context at a time.

The first time you log in, you already have a space set up for you — **My tasks**, with its Backlog and a **Getting started** board. Create more spaces whenever you want to separate a new project, client, or area from the rest.

## The space overview

Open a space from the list in the sidebar to see everything in it: your Backlog, and a grid of all its boards.

![A space overview showing the Backlog, the list of boards with progress bars, and the About this space panel](https://laraue.com/static/images/blog/docs/laraue-boards/space-overview.jpg)

Each board card in the grid shows a segmented progress bar and a breakdown by status, so you can see how a board is doing without opening it. Tap a board card to open it, or tap the Backlog row to see the issues waiting there.

## Creating a space

In the sidebar, under **Spaces**, tap **+ Create space**. Fill in:

- **Name** — e.g. "Mobile App", "Marketing", "Client: Acme"
- **Key** — three Latin letters used in issue keys, e.g. `MOB`. It's suggested from the first three Latin letters of the name; if the name has fewer, type it yourself
- **Color** — shown as a colored dot throughout the interface

## Switching spaces

Your spaces are listed in the sidebar. Tap a space name to switch to it — the boards, Backlog, and everything else in the main view updates to that space.

Whether you see every space or only some of them depends on your access: with global read access you see all spaces, otherwise only the ones you have been given direct access to.

## Assigning boards to a space

A board's space is set when it is created and stays fixed after that — day to day, there is no "move this board to another space" action.

Moving a board between spaces is possible, but only for an admin, from **Admin → Data movement**.

Moving a board to a different space changes the key of every issue on it, since keys are numbered per space. Any link or quoted key someone already shared for those issues — in a Telegram chat, a doc, anywhere — will point at the old key and no longer resolve. Move a board only when you're prepared for that.

## Description and links

A space can say what it is about: a description, and links to where its work lives — repositories, docs, designs, dashboards — each with a short note on what it is. Add them in the space's settings, under **About** and **Links**.

They're shown to everyone who can open the space, in **About this space** at the top of the space page. Fold it away with its arrow; it stays folded for you. The description supports Markdown.

They're also context for AI agents: [Claude over MCP](/documentation/integrations/mcp) can read them, and an agent you [hand an issue to](/documentation/integrations/agent-hand-off) gets them with every issue of the space — and works in the repositories the links point to. A URL can be in a space once; the same URL can be in other spaces, with their own notes.

## Editing and deleting a space

Open the space, then its settings, to edit its name, key, color, description and links — all saved together with **Save** at the top of the page — or to delete it.

![The space settings page, with Name, Key, Color, About and Links fields and the Save button at the top](https://laraue.com/static/images/blog/docs/laraue-boards/edit-space.jpg)

Deleting a space permanently deletes everything in it — every board and every issue. This cannot be undone. We're planning to add a step where you can move the boards to another space before deleting one, instead of losing them. Until then, move anything you want to keep out of the space first.

## Spaces and organizations

In a team context, spaces belong to an organization. Access to a space is controlled by permissions — configured at the organization level or separately per space — rather than every member automatically seeing every space. See [Permissions management](/documentation/working-in-a-team/permissions).

## Related pages

- [Epics — boards within a space](/documentation/concepts/epics)
- [Organizations — sharing spaces with a team](/documentation/concepts/organizations)
- [Permissions management](/documentation/working-in-a-team/permissions)