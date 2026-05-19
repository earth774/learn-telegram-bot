import type { Bot } from "grammy";

export function registerMessageHandlers(bot: Bot): void {
  bot.on("message:text", (ctx) =>
    ctx.reply(`คุณพิมพ์: ${ctx.message.text}`),
  );
}
