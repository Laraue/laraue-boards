---
title: Auto vs. manual save mode for linked chats
description: Once a Telegram chat is linked to Boards, choose whether every message becomes an issue automatically, or only the ones you save yourself with /save or /aisave. Includes /info for looking up a card without saving, or resolving issue links pasted into a message.
seoDescription: In a linked Telegram chat, every message can become an issue automatically, or only the ones you save with /save or /aisave.
keywords: [telegram bot save mode, telegram bot auto save, telegram save command, telegram aisave command, telegram info command, telegram info issue link, telegram delete command, telegram bot manual save]
type: documentation
project: boards
order: 5
createdAt: 2026-08-19
updatedAt: 2026-11-19
---
**Save mode** is the last step of [linking a chat](/documentation/integrations/telegram-linking), and it decides *when* a message in that chat turns into an issue: automatically, or only when someone asks for it.

## Every message (auto mode)

Every message sent in the chat becomes an issue immediately. If the sender edits their message afterward, the issue updates to match — auto mode keeps the issue in sync with the live message.

This is a good choice for a **solo or personal chat** — for example, your own "notes to self" chat linked to a specific project, where any message should become a card.

How the bot confirms each save depends on the chat's [confirmation setting](/documentation/integrations/telegram-chat-settings#reply-mode): a reply with the card's link, or a 👍 on the message. With reactions, reply to a message with `/info` (below) when you want the card's link.

## Only via /save (manual mode)

Nothing is saved automatically. Messages are tracked so they *can* be saved, but no issue exists until someone acts on one.

To save a message, **reply to it** with `/save`, optionally followed by the issue's title:

```
/save Follow up next sprint
```

The text after the command becomes the issue's **title**, and the message's text is saved as the description, as written. Send a bare `/save` and the title is the **first line** of the message (its first sentence, without markdown marks) — the description stays exactly as written. `/save` never uses AI, so it always gives the same result. If the message has no text to take a title from (only attachments), nothing is saved and the bot asks you to set the title yourself with `/save Your title`.

![Replying to a message with /save and a title in a group chat](https://laraue.com/static/images/blog/docs/laraue-boards/telegram-save-command.jpg)

This is the right choice for a **busy group chat** where only some messages should become cards.

Replying to any message in a photo/video **album** saves the whole album as one issue — content and caption come from the album's first message, and every attachment is attached to the issue.

Running `/save` again on a message that's already saved triggers a re-sync of the same card. In manual mode, this is the correct way to update the card on the board if the message in the chat was updated.

The bot answers `/save` the way the chat's [confirmation setting](/documentation/integrations/telegram-chat-settings#reply-mode) says: with the card's link, or with 👍 on the saved message (❤ when `/save` updates a card that already exists).

## /aisave — save with an AI-cleaned title and description

`/aisave` saves a message the same way `/save` does — reply to it — but the description is **always** run through AI first, instead of being stored as-is. The result is a structured card with two parts:

- **Title** — a short, focused summary of what the message is about, used as the issue's heading
- **Description** — the rest rewritten: grammar fixed, repeated points collapsed, and rambling text organized into clear bullet points

```
/aisave
```

Add a title after the command (`/aisave Fix the login retry`) and it is kept exactly as you typed it; the AI then rewrites only the description. Without a title, the AI writes the title too.

![An issue created with /aisave, showing an AI-generated title and a bullet-point description below it](https://laraue.com/static/images/blog/docs/laraue-boards/aisave-command.jpg)

Reach for it on messy, stream-of-consciousness messages — a rant in a group chat, a half-formed bug report — where a readable card is more useful than a copy-paste of the original text.

Everything else works the same as `/save`: it handles albums the same way, running it again on an already-saved message re-syncs the card, and the same create-issue permission check applies.

## /info — look up without saving

`/info` works the same way in both modes: reply to a tracked message to see the same card preview. It's most useful in auto mode, where the save happens silently and you need the link.

`/info` also works read-only and regardless of chat save mode — it doesn't require anything to have been saved by the bot at all.

### Resolving issue links pasted into a message

If the message you reply to contains one or more links to Boards issues, `/info` recognizes them and resolves each one independently, even if that message was never saved as a card. Two link shapes are recognized, both anchored to your organization's Boards URL:

- **Issue page**: `https://boards.laraue.com/organizations/{orgKey}/issues/{KEY}`
- **Board view**: `https://boards.laraue.com/organizations/{orgKey}/spaces/{spaceKey}/{boardId}?issue={KEY}`

A lookalike link on a different domain is never treated as one of these. For each recognized link, `/info` checks that the issue exists and that you have read access to it:

- If it exists and you can read it, the bot replies with the same card preview shown by `/save` and inline search — key, project, title, and an **Open issue** button.
- If it doesn't exist, or you lack read access, the bot sends the same generic "not available" notice either way. This is deliberate: a pasted link can't be used to probe whether a given issue key exists in an organization you otherwise can't see.

If the message has no recognized issue link, `/info` falls back to looking up whether the message itself is a tracked card. If it isn't, the reply now also shows a sample of the expected link format.

## /delete — remove a message's issue

Reply to a message with `/delete` to delete the issue saved from it. The bot first shows the issue and asks you to confirm with **🗑 Delete** (or **✖ Cancel**); only then is the issue deleted, and the bot replies "🗑 Card deleted." The Telegram message itself stays. If the message has no issue yet, or you don't hold the **Delete** permission for it, the bot tells you so and nothing is deleted.

## When the chat asks where to save

If the chat isn't linked all the way down to a status — it asks for the space, epic or status each time — a new message in auto mode, or your `/save` in manual mode, first gets a **📥 Where should this go?** question. The card is created once you pick; `/aisave` and the title you gave still apply. See [Picking where a message goes](/documentation/integrations/telegram-chat-settings#destination-picker).

## Permissions

Every save checks whether you have create-issue permission in the destination epic (the one you picked, when the chat asks). Linking a chat doesn't hand everyone in it permission to create cards there. See [Permissions management](/documentation/working-in-a-team/permissions) for how to grant it.

## Related pages

- [Telegram chat settings](/documentation/integrations/telegram-chat-settings) — where messages go and how the bot confirms them
- [Linking a Telegram chat to Boards](/documentation/integrations/telegram-linking)
- [Capturing Telegram messages](/documentation/working-alone/telegram-messages) — forwarding messages without linking a chat
- [Permissions management](/documentation/working-in-a-team/permissions)
