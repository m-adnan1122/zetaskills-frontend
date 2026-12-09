import "server-only";

export type ContactPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
};

function trimField(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export function parseContactBody(body: unknown): ContactPayload | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  if (record.privacy !== "on" && record.privacy !== true && record.privacy !== "true") return null;
  const firstName = trimField(record.firstName, 80);
  const email = trimField(record.email, 254);
  const phone = trimField(record.phone, 40);
  const message = trimField(record.message, 4000);
  const lastName = trimField(record.lastName, 80);
  if (!firstName || !email || !phone || !message) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { firstName, lastName, email, phone, message };
}

export function contactInbox(): string {
  return process.env.CONTACT_TO_EMAIL?.trim() || process.env.ENROLLMENT_TO_EMAIL?.trim() || "";
}

export async function sendContactEmail(payload: ContactPayload, idempotencyKey: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL?.trim() || process.env.ENROLLMENT_FROM_EMAIL?.trim();
  const to = contactInbox();
  if (!apiKey || !from || !to) throw new Error("Email service not configured");

  const name = [payload.firstName, payload.lastName].filter(Boolean).join(" ");
  const subject = `ZetaSkills contact: ${name}`;
  const text = [
    `Name: ${name}`,
    `Email: ${payload.email}`,
    `Phone: +92 ${payload.phone}`,
    "",
    "Message:",
    payload.message,
  ].join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ from, to: [to], reply_to: [payload.email], subject, text }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("Email delivery failed");
}