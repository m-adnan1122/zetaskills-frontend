import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { contactInbox, parseContactBody, sendContactEmail } from "@/lib/contact-submit";

export const runtime = "nodejs";
export const maxDuration = 30;

const buckets = new Map<string, { count: number; reset: number }>();

function allowed(request: Request) {
  const key = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim().slice(0, 100);
  const now = Date.now();
  if (buckets.size >= 500) buckets.forEach((value, ip) => { if (value.reset < now) buckets.delete(ip); });
  const current = buckets.get(key);
  if (!current || current.reset < now) {
    buckets.set(key, { count: 1, reset: now + 3600000 });
    return true;
  }
  current.count += 1;
  return current.count <= 10;
}

export async function POST(request: Request) {
  if (!allowed(request)) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 8000) return NextResponse.json({ ok: false }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const payload = parseContactBody(body);
  if (!payload) return NextResponse.json({ ok: false }, { status: 400 });

  if (!contactInbox()) return NextResponse.json({ ok: false }, { status: 503 });

  try {
    await sendContactEmail(payload, `contact/${randomUUID()}`);
    return NextResponse.json({ ok: true });
  } catch {
    console.error("Contact email delivery failed");
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}