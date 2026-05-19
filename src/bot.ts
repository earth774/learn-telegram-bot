import { Bot, webhookCallback } from "grammy";
import { registerHandlers } from "./handlers";

export type WebhookHandler = (request: Request) => Promise<Response>;

const bots = new Map<string, Bot>();
const webhookHandlers = new Map<string, WebhookHandler>();

function createBot(token: string): Bot {
  const bot = new Bot(token);
  registerHandlers(bot);
  return bot;
}

export function getBot(token: string): Bot {
  let bot = bots.get(token);
  if (!bot) {
    bot = createBot(token);
    bots.set(token, bot);
  }
  return bot;
}

export function getWebhookHandler(token: string): WebhookHandler {
  const cached = webhookHandlers.get(token);
  if (cached) {
    return cached;
  }

  const handler = webhookCallback(getBot(token), "cloudflare-mod");
  webhookHandlers.set(token, handler);
  return handler;
}
