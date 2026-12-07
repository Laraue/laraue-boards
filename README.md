# Laraue Boards (Frontend)

The backend for this application lives in the
[Laraue.Apps.StructuredMessages repository](https://github.com/win7user10/Laraue.Apps.StructuredMessages).

## Interface example

<img width="1867" height="1944" alt="image" src="https://github.com/user-attachments/assets/2e3f9d69-8fba-4f40-9820-730a1b5719b6" />

## Local setup

Install dependencies:

```bash
pnpm install
```

Create `.env` in the repository root:

```env
NUXT_PUBLIC_BOARDS_API_BASE_URL=http://localhost:5200
NUXT_PUBLIC_RETRO_API_BASE_URL=http://localhost:5201
NUXT_PUBLIC_TELEGRAM_BOT_ID=
NUXT_PUBLIC_GOOGLE_CLIENT_ID=
```

The browser calls the backend directly. The API base URL must therefore be the backend origin
without a trailing `/api` path.

Start the boards API on port `5200`, the retro API on port `5201`, then start the frontend:

```bash
pnpm dev
```

The frontend is available at `http://localhost:3000`.

## Authorization

### Local development

Sign in locally with a demo account: add `{ "Email": ..., "Password": ... }` to the backend's
`DemoAccounts:Accounts` and open `/login?email-login=true`. Google sign-in works locally too, see
[Authorization through Google](#authorization-through-google).

### Authorization through a real Telegram Mini App

#### 1. Expose the backend and frontend through ngrok

Create `ngrok.yml`:

```yaml
version: 3
agent:
  authtoken: <your-ngrok-token>
tunnels:
  back:
    addr: 5200
    proto: http
  front:
    addr: 3000
    proto: http
```

Start both tunnels:

```bash
ngrok start --all --config ngrok.yml
```

ngrok displays a separate public URL for each tunnel. Keep both values:

- Frontend URL: the URL of the `front` tunnel.
- Backend URL: the URL of the `back` tunnel.

#### 2. Configure the application

Allow the frontend URL in the backend development CORS configuration. For example:

```json
{
  "Cors": {
    "Hosts": ["http://localhost:3000", "https://<frontend-tunnel>.ngrok-free.app"]
  }
}
```

Point the frontend directly to the backend tunnel:

```env
NUXT_PUBLIC_BOARDS_API_BASE_URL=https://<backend-tunnel>.ngrok-free.app
```

Restart the frontend after changing `.env`.

#### 3. Configure the Telegram bot

In @BotFather, open the bot's Mini App settings and set the Main App URL to the frontend tunnel URL,
for example: `https://<frontend-tunnel>.ngrok-free.app/`.

Open the Mini App from Telegram. After successful authentication, the app opens the organization
selection page. Check the browser console, the backend logs, and the ngrok request log if
authentication fails.

#### Optional: browser console inside Telegram

For temporary debugging, add these entries to the existing `app.head.script` array in
`nuxt.config.ts`:

```ts
{ src: 'https://cdn.jsdelivr.net/npm/eruda' },
{ innerHTML: 'eruda.init();' },
```

Remove them after debugging.

### Authorization through Telegram

1. Start the frontend and backend ngrok tunnels as described above.
2. Allow the frontend tunnel URL in backend CORS.
3. Set `NUXT_PUBLIC_BOARDS_API_BASE_URL` to the backend tunnel URL.
4. Send `/setdomain` to @BotFather, select the bot, and send the frontend tunnel hostname without
   the protocol, for example `<frontend-tunnel>.ngrok-free.app`.
5. Set the bot's numeric id - the part of its token before `:` - in `.env`. The sign-in page draws
   its own "Continue with Telegram" button and opens Telegram's sign-in popup for this bot:

   ```env
   NUXT_PUBLIC_TELEGRAM_BOT_ID=<bot-id>
   ```

6. Restart the frontend and open the frontend tunnel URL in a browser.

### Authorization through Google

1. Take the **Client ID** of the "Web application" OAuth client from Google Cloud Console (Google
   Auth Platform → Clients). Its **Authorized JavaScript origins** must include the frontend origin,
   e.g. `http://localhost:3000` locally or `https://boards.laraue.com` in production.
2. Set the same Client ID in the frontend `.env` and in the backend's `GoogleAuth:ClientId`, and the
   client's **Client secret** in the backend's `GoogleAuth:ClientSecret`. The frontend draws its own
   "Continue with Google" button and gets an authorization code from Google's OAuth popup; the
   backend exchanges it for an ID token with the secret:

   ```env
   NUXT_PUBLIC_GOOGLE_CLIENT_ID=<client-id>.apps.googleusercontent.com
   ```

3. Restart the frontend. The "Continue with Google" button appears on the sign-in page; it stays
   hidden while `NUXT_PUBLIC_GOOGLE_CLIENT_ID` is empty.

## License

The code is source available under the [PolyForm Noncommercial License 1.0.0](LICENSE.md): you can
read, run and change it for noncommercial purposes. Commercial use needs a separate license, write
to info@laraue.com.

This covers the code. Using the hosted service at https://boards.laraue.com follows its own plans
and terms.
