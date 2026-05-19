# my-telegram-bot

Telegram bot on [Cloudflare Workers](https://developers.cloudflare.com/workers/) using [grammY](https://grammy.dev/) (webhook mode).

## Prerequisites

- Node.js 22+ (required by Wrangler 4)
- [Cloudflare account](https://dash.cloudflare.com/sign-up)
- Telegram bot token from [@BotFather](https://t.me/BotFather)

## Quick start

```bash
git clone <your-repo-url>
cd my-telegram-bot
npm install
cp .dev.vars.example .dev.vars
# Edit .dev.vars — set BOT_TOKEN and WEBHOOK_SECRET
```

Generate a webhook secret (32 random bytes as hex):

```bash
openssl rand -hex 32
```

Put the same value in `.dev.vars` as `WEBHOOK_SECRET` and in Telegram `setWebhook` as `secret_token` (see below).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Local Worker (`http://localhost:8787`) |
| `npm run deploy` | Deploy to Cloudflare |
| `npm test` | Run tests (watch) |
| `npm run test:run` | Run tests once |
| `npm run typecheck` | TypeScript check |
| `npm run cf-typegen` | Regenerate `worker-configuration.d.ts` |

## Local development

1. Start the worker:

   ```bash
   npm run dev
   ```

2. Expose localhost to the internet (Telegram needs HTTPS). Example with [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/):

   ```bash
   cloudflared tunnel --url http://localhost:8787
   ```

   Use the `https://*.trycloudflare.com` URL as your webhook URL.

3. Register the webhook (replace placeholders):

   ```bash
   curl -X POST "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook" \
     -H "Content-Type: application/json" \
     -d '{
       "url": "https://<your-tunnel-host>",
       "secret_token": "<WEBHOOK_SECRET>"
     }'
   ```

4. Open your bot in Telegram and send `/start`.

Health check: `GET http://localhost:8787` → `OK`

## Production deploy

1. Log in to Cloudflare:

   ```bash
   npx wrangler login
   ```

2. Set secrets (one-time per environment):

   ```bash
   npx wrangler secret put BOT_TOKEN
   npx wrangler secret put WEBHOOK_SECRET
   ```

3. Deploy:

   ```bash
   npm run deploy
   ```

4. Point Telegram at your Worker URL:

   ```bash
   curl -X POST "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook" \
     -H "Content-Type: application/json" \
     -d '{
       "url": "https://my-telegram-bot.<your-subdomain>.workers.dev",
       "secret_token": "<WEBHOOK_SECRET>"
     }'
   ```

5. Verify webhook info:

   ```bash
   curl "https://api.telegram.org/bot<BOT_TOKEN>/getWebhookInfo"
   ```

View logs: `npx wrangler tail`

## Testing

```bash
npm run typecheck
npm run test:run
```

Tests use mock Telegram updates and stub calls to `api.telegram.org` so no real bot token is required in CI.

## CI/CD

GitHub Actions workflows:

- **CI** (`.github/workflows/ci.yml`) — `typecheck` + tests on push/PR
- **Deploy** (`.github/workflows/deploy.yml`) — deploy to Cloudflare on push to `main`

### Required GitHub secrets (deploy)

| Secret | Description |
|--------|-------------|
| `CLOUDFLARE_API_TOKEN` | API token with Workers edit permission |
| `CLOUDFLARE_ACCOUNT_ID` | Account ID from Cloudflare dashboard |

Worker secrets (`BOT_TOKEN`, `WEBHOOK_SECRET`) are set via `wrangler secret put`, not in GitHub.

## Project structure

```
src/
├── index.ts          # HTTP entry (health + webhook)
├── bot.ts            # Bot instance cache
├── webhook.ts        # Secret + JSON validation
├── env.ts            # Env types
└── handlers/         # Commands & message handlers
test/
├── index.spec.ts
└── helpers/          # Fixtures & Telegram API mock
```

## Security notes

- Never commit `.dev.vars` or real tokens (see `.gitignore`)
- Always use `WEBHOOK_SECRET` / `secret_token` in production
- Rotate secrets if leaked
