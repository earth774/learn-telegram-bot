import type { Bot } from "grammy";
import { registerCommandHandlers } from "./commands";
import { registerMessageHandlers } from "./messages";

export function registerHandlers(bot: Bot): void {
  registerCommandHandlers(bot);
  registerMessageHandlers(bot);
}
