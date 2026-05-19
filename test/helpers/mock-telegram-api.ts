import { vi } from "vitest";

type FetchFn = typeof fetch;

export type TelegramApiCall = {
	url: string;
	method: string;
	body: unknown;
};

/** Records outbound calls to api.telegram.org and returns ok responses */
export function mockTelegramApi() {
	const calls: TelegramApiCall[] = [];
	const originalFetch = globalThis.fetch;

	const mockFetch: FetchFn = async (input, init) => {
		const url =
			typeof input === "string"
				? input
				: input instanceof URL
					? input.href
					: input.url;

		if (url.includes("api.telegram.org")) {
			let body: unknown = null;
			if (typeof init?.body === "string") {
				body = JSON.parse(init.body);
			}

			calls.push({
				url,
				method: init?.method ?? "GET",
				body,
			});

			return new Response(
				JSON.stringify({ ok: true, result: { message_id: 99 } }),
				{ status: 200, headers: { "content-type": "application/json" } },
			);
		}

		return originalFetch(input, init);
	};

	vi.stubGlobal("fetch", mockFetch);

	return {
		calls,
		restore() {
			vi.unstubAllGlobals();
		},
	};
}
