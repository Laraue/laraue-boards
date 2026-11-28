---
title: Change history — see what changed on an issue
seoTitle: Issue change history
description: Every issue in Laraue Boards keeps a readable history of what changed, when, and who changed it — status changes, board moves, comments, and attachments.
keywords: [issue history kanban, audit log task tracker, activity log project management, track changes issue]
type: documentation
project: boards
order: 7
createdAt: 2026-08-07
updatedAt: 2026-10-28
---
The **History** tab on an issue shows what changed, when, and who changed it — as a plain, readable log, not raw data.

![The History tab on an issue, showing a status change, added comments, an attribute change, a description change, and the issue being created](https://laraue.com/static/images/blog/docs/laraue-boards/issue-history.jpg)

## What gets logged

History tracks every kind of change an issue can go through:

- **Space, epic, and status** — moving an issue to a different space, board, or column
- **Attributes** — adding, changing, or removing a value on any custom attribute
- **Title** — a title being changed, shown as **Title: Old → New**
- **Content and description** — any edit to the issue's text
- **Comments** — a comment being created, edited, or deleted
- **Attachments** — a file being added or removed

Simple value changes — a status, a board, an attribute — read as a plain **Field: Old → New** line. Text-heavy changes — editing the content or a comment — show a **word-level diff** instead: the entry shows how much was added and removed, and expanding it shows the text with removed words struck out and added words highlighted, so you see exactly what changed in the text, not just that it changed.

Entries are grouped by day, with a **Today**, **Yesterday**, or date label above each group. Each entry shows the author's avatar with the time of the change under it; hover the avatar for the name. A change made through an [API key](/documentation/integrations/api-keys) — an AI agent, a script — has a small key on its avatar, and the hint reads like "John Kevin via API key Claude MCP".

A single entry can bundle more than one change at once — moving a board and updating its status in the same action shows up as one timestamped entry with both lines, not two separate ones.

## Related pages

- [Issues — what they are](/documentation/concepts/issues)
- [Comments](/documentation/features/comments)
- [Organization history — the same log, combined across every issue](/documentation/features/organization-history)