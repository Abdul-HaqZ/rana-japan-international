import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { BUDGETS } from "./budgets";
import { getCar } from "./cars";

/**
 * Booking storage seam.
 * Prototype: appends to data/bookings.json on local disk (gitignored).
 * Production: replace saveBooking() with the Supabase `submit_booking()`
 * RPC (insert-only RLS; schema in ../../SUPABASE-SCHEMA.md). Note serverless filesystems
 * (Vercel) are ephemeral — local JSON is for demo/local use only.
 * No ID/passport upload in the prototype: that is a Phase 1 production
 * decision (private Supabase Storage bucket + signed URLs + retention policy).
 */
export interface Booking {
  referenceId: string;
  fullName: string;
  whatsapp: string;
  email?: string;
  carId: string;
  carLabel: string;
  budgetUgx: string;
  message?: string;
  status: "pending";
  createdAt: string;
}

const DATA_FILE = path.join(process.cwd(), "data", "bookings.json");

/**
 * Serialise writes within this process so concurrent submissions cannot
 * read-modify-write over each other and silently drop enquiries.
 * (Still demo-only storage — see header note.)
 */
let writeQueue: Promise<void> = Promise.resolve();

export function saveBooking(b: Booking): Promise<void> {
  const run = async () => {
    await mkdir(path.dirname(DATA_FILE), { recursive: true });
    let existing: Booking[] = [];
    try {
      existing = JSON.parse(await readFile(DATA_FILE, "utf8")) as Booking[];
      if (!Array.isArray(existing)) existing = [];
    } catch {
      existing = [];
    }
    // Reference IDs must be unique — regenerate on the rare collision.
    const taken = new Set(existing.map((x) => x.referenceId));
    while (taken.has(b.referenceId)) b.referenceId = makeReferenceId();
    existing.push(b);
    await writeFile(DATA_FILE, JSON.stringify(existing, null, 2), "utf8");
  };
  writeQueue = writeQueue.then(run, run);
  return writeQueue;
}

export function makeReferenceId(): string {
  return `RJI-${randomBytes(4).toString("hex").toUpperCase().slice(0, 6)}`;
}

/** Strip markup/control chars and cap length. */
export function sanitise(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[<>\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export interface BookingInput {
  fullName: string;
  whatsapp: string;
  email: string;
  carId: string;
  budgetUgx: string;
  message: string;
}

export function validateBooking(raw: Record<string, unknown>): { errors: Record<string, string>; value?: BookingInput } {
  const value: BookingInput = {
    fullName: sanitise(raw.fullName, 80),
    whatsapp: sanitise(raw.whatsapp, 20),
    email: sanitise(raw.email, 120),
    carId: sanitise(raw.carId, 80),
    budgetUgx: sanitise(raw.budgetUgx, 40),
    message: sanitise(raw.message, 1000),
  };
  const errors: Record<string, string> = {};
  if (value.fullName.length < 2 || !/\p{L}/u.test(value.fullName)) errors.fullName = "Please enter your full name.";
  // Shape check plus a real digit count, so "-------" or "+ - -" cannot pass.
  const phoneDigits = value.whatsapp.replace(/\D/g, "");
  if (!/^\+?[0-9\s()-]+$/.test(value.whatsapp) || phoneDigits.length < 9 || phoneDigits.length > 15) {
    errors.whatsapp = "Enter a valid WhatsApp number, e.g. +256 7XX XXX XXX.";
  }
  if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.email)) errors.email = "That email address does not look valid.";
  if (value.carId !== "sourcing-request" && !getCar(value.carId)) errors.carId = "Please choose a car from the sample inventory, or a sourcing request.";
  if (!(BUDGETS as readonly string[]).includes(value.budgetUgx)) errors.budgetUgx = "Please select a budget range.";
  return Object.keys(errors).length ? { errors } : { errors, value };
}
