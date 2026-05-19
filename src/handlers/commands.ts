import type { Bot } from "grammy";

export function registerCommandHandlers(bot: Bot): void {
  bot.command("start", (ctx) =>
    ctx.reply("สวัสดี! 👋 Bot พร้อมใช้งานแล้ว"),
  );

  bot.command("help", (ctx) =>
    ctx.reply("คำสั่งที่ใช้ได้:\n/start - เริ่มต้น\n/help - ความช่วยเหลือ"),
  );
}
