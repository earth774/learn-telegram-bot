const SECRET_HEADER = "X-Telegram-Bot-Api-Secret-Token";

export function verifyWebhookSecret(
  request: Request,
  secret: string | undefined,
): boolean {
  if (!secret) {
    return true;
  }
  return request.headers.get(SECRET_HEADER) === secret;
}

export async function isValidTelegramUpdate(request: Request): Promise<boolean> {
  try {
    await request.clone().json();
    return true;
  } catch {
    return false;
  }
}
