import {
	env,
	createExecutionContext,
	waitOnExecutionContext,
	SELF,
} from "cloudflare:test";
import { describe, it, expect } from "vitest";
import worker from "../src/index";
import { mockTelegramApi } from "./helpers/mock-telegram-api";
import { startCommandUpdate } from "./helpers/telegram";

const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;

const webhookHeaders = {
	"content-type": "application/json",
	"X-Telegram-Bot-Api-Secret-Token": env.WEBHOOK_SECRET,
};

describe("Telegram webhook worker", () => {
	it("responds to health checks without requiring a Telegram update", async () => {
		const request = new IncomingRequest("http://example.com");
		const ctx = createExecutionContext();
		const response = await worker.fetch(request, env, ctx);
		await waitOnExecutionContext(ctx);
		expect(response.status).toBe(200);
		expect(await response.text()).toBe("OK");
	});

	it("rejects POST requests with an invalid webhook secret", async () => {
		const response = await SELF.fetch("https://example.com", {
			method: "POST",
			headers: {
				"content-type": "application/json",
				"X-Telegram-Bot-Api-Secret-Token": "wrong-secret",
			},
			body: JSON.stringify({ update_id: 1 }),
		});
		expect(response.status).toBe(401);
		expect(await response.text()).toBe("Unauthorized");
	});

	it("rejects empty webhook requests without throwing JSON parse errors", async () => {
		const response = await SELF.fetch("https://example.com", {
			method: "POST",
			headers: webhookHeaders,
			body: "",
		});
		expect(response.status).toBe(400);
		expect(await response.text()).toBe("Invalid Telegram update");
	});

	it("handles /start and replies via Telegram API", async () => {
		const telegram = mockTelegramApi();

		try {
			const response = await SELF.fetch("https://example.com", {
				method: "POST",
				headers: webhookHeaders,
				body: JSON.stringify(startCommandUpdate()),
			});

			expect(response.status).toBe(200);
			expect(telegram.calls.length).toBeGreaterThan(0);

			const sendMessage = telegram.calls.find((call) =>
				call.url.includes("sendMessage"),
			);
			expect(sendMessage).toBeDefined();

			const body = sendMessage!.body as { chat_id: number; text: string };
			expect(body.chat_id).toBe(123456789);
			expect(body.text).toContain("สวัสดี");
		} finally {
			telegram.restore();
		}
	});
});
