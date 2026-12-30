import { NextResponse, type NextRequest } from "next/server";
import { getCar } from "@/lib/cars";
import { makeReferenceId, saveBooking, validateBooking, type Booking } from "@/lib/bookings";

export const runtime = "nodejs";

/** Per-IP rate limit: 5 submissions per 10 minutes (in-memory; use a shared
 *  store / Supabase + edge rules in production). Note x-forwarded-for is only
 *  trustworthy behind a proxy that sets it (e.g. Vercel); a directly exposed
 *  origin should key on the socket address instead. */
const hits = new Map<string, number[]>();
const LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_BODY_BYTES = 16 * 1024;
const MIN_FILL_MS = 2500;
const MAX_FILL_MS = 24 * 60 * 60 * 1000;

function rateLimit(ip: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  // Prune stale entries so the map cannot grow without bound.
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
  }
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  const limited = recent.length > LIMIT;
  return {
    limited,
    retryAfterSec: limited ? Math.max(1, Math.ceil((recent[0] + WINDOW_MS - now) / 1000)) : 0,
  };
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const { limited, retryAfterSec } = rateLimit(ip);
  if (limited) {
    return NextResponse.json(
      { ok: false, error: "Too many enquiries from this connection. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } },
    );
  }

  if (!(req.headers.get("content-type") ?? "").includes("application/json")) {
    return NextResponse.json({ ok: false, error: "Expected a JSON request body." }, { status: 415 });
  }
  const declaredLength = Number(req.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "Request body too large." }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY_BYTES) {
      return NextResponse.json({ ok: false, error: "Request body too large." }, { status: 413 });
    }
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: real users never fill the hidden "website" field.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    // Pretend success so bots learn nothing; store nothing.
    return NextResponse.json({ ok: true, referenceId: makeReferenceId() }, { status: 201 });
  }

  // Time-trap: a human needs a few seconds to complete the form, and a
  // day-old form token is a replay, not a person.
  const startedAt = typeof body.startedAt === "number" ? body.startedAt : 0;
  const fillMs = Date.now() - startedAt;
  if (!startedAt || fillMs < MIN_FILL_MS || fillMs > MAX_FILL_MS) {
    return NextResponse.json(
      { ok: false, error: "That was submitted too quickly — please review the form and try again." },
      { status: 400 },
    );
  }

  const { errors, value } = validateBooking(body);
  if (!value) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const car = getCar(value.carId);
  const booking: Booking = {
    referenceId: makeReferenceId(),
    fullName: value.fullName,
    whatsapp: value.whatsapp,
    ...(value.email ? { email: value.email } : {}),
    carId: value.carId,
    carLabel: car ? `${car.year} ${car.make} ${car.model} ${car.trim} (sample)` : "Sourcing request — model in message",
    budgetUgx: value.budgetUgx,
    ...(value.message ? { message: value.message } : {}),
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  try {
    await saveBooking(booking);
  } catch {
    return NextResponse.json(
      { ok: false, error: "We could not save your enquiry just now. Please try again, or contact us on WhatsApp (number to confirm)." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      referenceId: booking.referenceId,
      message: `Enquiry received. Quote reference ${booking.referenceId} in any follow-up. This is a prototype — sample inventory, no payment taken.`,
    },
    { status: 201 },
  );
}
