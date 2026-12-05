---
title: Creating an organization and inviting your team
seoTitle: Create an organization and invite your team
description: Step-by-step guide to creating a Laraue Boards organization, generating an invite link, and bringing your team members in.
keywords: [create team workspace telegram, invite team kanban, shared project management telegram, team onboarding task tracker]
type: documentation
project: boards
order: 1
createdAt: 2026-04-22
updatedAt: 2026-12-05
---
An organization lets multiple people share boards and collaborate on the same issues. Setting one up takes under two minutes.

## Step 1 — Create the organization

Open the organization selection screen with **Switch organization** at the top of the sidebar, and tap **+ Create organization**.

Fill in:
- **Name** — your company, team, or project name
- **Slug** — a URL-safe identifier, auto-suggested from the name
- **Color** — used in the sidebar and the organization switcher

![The Create organization form, with Name, Slug, and Color fields](https://laraue.com/static/images/blog/docs/laraue-boards/create-organization.jpg)

Tap **Create organization**. You are immediately set as the Owner.

The slug you enter isn't used as-is: a random postfix is appended to it to form the organization's actual key, so it can't be guessed.

The organization starts with one space named after it. Its key — the prefix of every issue key in it — is the first three Latin letters of the name: **Acme Studio** gives `ACM`, so issues are `ACM-1`, `ACM-2`. If the name has fewer than three Latin letters, the form asks you to type the key. You can rename the space and change its key later in the space settings.

## Step 2 — Share the invite link

Once the organization is created, Boards opens **Admin → Permissions** with the invite link — it's generated together with the organization, so there's nothing to set up. You can come back to it anytime from **Admin** in the sidebar.

![The Invite people card with the invite link](https://laraue.com/static/images/blog/docs/laraue-boards/invite-link.jpg)

Copy the link and send it to your teammate in Telegram, or however you prefer. When they open it and accept, they join the organization.

## Step 3 — Configure their access

A new member starts with **no permissions at all** — they can't see anything in the organization until you grant access. Until then they see a screen saying they've joined and are waiting for an admin to give them access. Open **Admin → Permissions**, find them in the member list, and tap through to their permissions page to set up what they can do. See [Permissions management](/documentation/working-in-a-team/permissions) for the full breakdown.

## Managing the invite link

The invite link does not expire. If you need to invalidate it — for example if you shared it publicly by mistake — use **Create a new link**. This requires the *Manage members and permissions* administrative permission. A new link is created and the old one stops working; members who already joined are not affected.

## Related pages

- [Organizations overview](/documentation/concepts/organizations)
- [Permissions management](/documentation/working-in-a-team/permissions)