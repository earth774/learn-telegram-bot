/** Minimal Telegram update payloads for worker tests */

export function startCommandUpdate(overrides: { update_id?: number; chatId?: number } = {}) {
	const chatId = overrides.chatId ?? 123456789;
	return {
		update_id: overrides.update_id ?? 1,
		message: {
			message_id: 1,
			date: Math.floor(Date.now() / 1000),
			chat: { id: chatId, type: "private" as const, first_name: "Test" },
			from: {
				id: chatId,
				is_bot: false,
				first_name: "Test",
			},
			text: "/start",
			entities: [{ offset: 0, length: 6, type: "bot_command" as const }],
		},
	};
}

export function textMessageUpdate(text: string, chatId = 123456789) {
	return {
		update_id: 2,
		message: {
			message_id: 2,
			date: Math.floor(Date.now() / 1000),
			chat: { id: chatId, type: "private" as const, first_name: "Test" },
			from: { id: chatId, is_bot: false, first_name: "Test" },
			text,
		},
	};
}
