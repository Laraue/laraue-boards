---
title: Save links and ideas from Telegram — and find them later
seoTitle: Save links and ideas from Telegram
description: Forward links, notes, photos and ideas from Telegram to a bot and they land on a board you can search and sort, instead of disappearing in Saved Messages.
keywords: [save links from telegram, telegram saved messages alternative, save telegram messages as tasks, telegram notes to self, telegram bookmark links, telegram idea inbox]
type: documentation
project: boards
order: 2
createdAt: 2026-10-01
updatedAt: 2026-12-05
---
Telegram is where you read interesting links, get ideas and receive requests — and Saved Messages is where they disappear: easy to save, hard to find. This guide turns what you forward into a board you can search and sort, so a link saved today is still easy to find in three months.

## How it works

Forward any message to [@msgboard_bot](https://t.me/msgboard_bot). It becomes an issue in your personal organization, in the Backlog of its first space (My tasks, or Default Space in accounts created before December 2026, unless you renamed it), and the bot replies with a link to the new card (or puts 👍 on the message, if you've switched to reactions). Text, links, photos, videos and albums all work.

![A forwarded message in Telegram with the bot's reaction confirming it was saved](https://laraue.com/static/images/blog/docs/laraue-boards/message-board-bot-processed-message.jpg)

The card keeps the text (up to 4,096 characters), the media, the sender's name and when the message was sent. Your personal organization is private: nobody else sees it, and there is nothing to set up.

## Make it a habit

1. Open the chat with the bot once and pin it, so it stays at the top of your chat list.
2. When you see something worth keeping, long-press the message, tap **Forward** and choose the bot.
3. Want a specific board instead of the Backlog? Send `/link` in your private chat with the bot, tap **📍 Change destination** and choose a board, then pick **Every message**. From then on, anything you send straight to the bot lands there. Or tap **❓ Ask for the space each time** to choose a board for each message as it arrives — see [One inbox chat, sort later](/documentation/integrations/telegram-chat-settings#inbox-chat).

## Sort it when you have time

Everything starts in the Backlog, so saving stays instant and sorting can wait. When you are ready, open an issue and move it to another board or status. Create a board per area — reading list, project ideas, one per client — and group boards into spaces when you have several. Cards in a Done column stay out of the way but remain searchable. See [The Backlog](/documentation/working-alone/backlog).

## Find anything later

- **In the app.** Every board and the Backlog have a search box, and **All issues** searches across the whole organization.
- **From any chat.** Type `@msgboard_bot` and a word from the link or note, and the results appear without leaving the conversation. See [Searching issues from any Telegram chat](/documentation/integrations/telegram-inline-search).

## Clean up a rambling note

If your private chat is linked in manual mode, reply to a long, messy note with `/aisave`. It rewrites the text into a clean title and a bullet-point description. It runs on tokens, and every user gets a free allowance each month. See [Auto vs. manual save mode](/documentation/integrations/telegram-save-modes).

![Video: /aisave in a team chat turns a long, messy note into a card with a short title and a list](https://youtu.be/VqaltZjgO3k)

## Why not just Saved Messages?

Saved Messages is a single stream, and Laraue Boards adds structure to it:

- **Columns and statuses** — an idea can move from "to look at" to "done".
- **Boards and spaces** — one place per project, client or topic.
- **Search** — in the app and from any chat.

## Start now

Open [@msgboard_bot](https://t.me/msgboard_bot) in Telegram and forward your first message. To see the board, open [Laraue Boards](https://boards.laraue.com).

## Related pages

- [Capturing Telegram messages](/documentation/working-alone/telegram-messages)
- [Solo usage — personal boards without a team](/documentation/working-alone/personal-boards)
- [The Backlog](/documentation/working-alone/backlog)
- [Search — find issues on a board or in the Backlog](/documentation/features/search)
