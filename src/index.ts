import { getWebhookHandler, type WebhookHandler } from "./bot";
import type { Env } from "./env";
import { isValidTelegramUpdate, verifyWebhookSecret } from "./webhook";

export type { Env } from "./env";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "GET") {
      return new Response("OK");
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    if (!verifyWebhookSecret(request, env.WEBHOOK_SECRET)) {
      return new Response("Unauthorized", { status: 401 });
    }

    if (!(await isValidTelegramUpdate(request))) {
      return new Response("Invalid Telegram update", { status: 400 });
    }

    const handleUpdate: WebhookHandler = getWebhookHandler(env.BOT_TOKEN);
    return handleUpdate(request);
  },
};
