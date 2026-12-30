"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BUDGETS } from "@/lib/budgets";
import { cars, formatUgx, getCar } from "@/lib/cars";
import { SAMPLE_LABEL } from "@/lib/site";
import { WhatsAppCTA } from "./Chrome";

const inputCls =
  "w-full rounded-none border border-zinc-300 bg-white px-4 py-3 text-[15px] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40 aria-[invalid=true]:border-brand";
const labelCls = "mb-1.5 block text-sm font-bold text-ink";

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "done"; referenceId: string }
  | { kind: "error"; message: string };

export default function BookingForm() {
  const params = useSearchParams();
  const preselected = params.get("car") ?? "";
  const startedAt = useRef(Date.now());
  const [state, setState] = useState<State>({ kind: "idle" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [carId, setCarId] = useState(getCar(preselected) ? preselected : "sourcing-request");
  const selected = getCar(carId);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state.kind === "error") errorRef.current?.focus();
  }, [state]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState({ kind: "sending" });
    setFieldErrors({});
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.get("fullName"),
          whatsapp: form.get("whatsapp"),
          email: form.get("email"),
          carId,
          budgetUgx: form.get("budgetUgx"),
          message: form.get("message"),
          website: form.get("website"), // honeypot — humans leave this empty
          startedAt: startedAt.current,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean; referenceId?: string; error?: string; errors?: Record<string, string>;
      };
      if (res.ok && data.ok && data.referenceId) {
        setState({ kind: "done", referenceId: data.referenceId });
      } else if (data.errors) {
        setFieldErrors(data.errors);
        setState({ kind: "error", message: "Please fix the highlighted fields and try again." });
      } else {
        setState({ kind: "error", message: data.error ?? "Something went wrong. Please try again." });
      }
    } catch {
      setState({ kind: "error", message: "Network error — check your connection and try again." });
    }
  }

  if (state.kind === "done") {
    return (
      <div className="rounded-none border border-green-200 bg-green-50 p-8 text-center" role="status">
        <span aria-hidden="true" className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#0E7340] text-2xl font-black text-white">✓</span>
        <h2 className="mt-5 text-2xl font-extrabold">Enquiry received</h2>
        <p className="mx-auto mt-3 max-w-md text-zinc-700">
          Your booking reference is{" "}
          <strong className="rounded bg-white px-2 py-0.5 font-mono text-ink ring-1 ring-zinc-200">{state.referenceId}</strong>.
          Quote it in any follow-up. No payment has been taken — this is a
          prototype with {SAMPLE_LABEL.toLowerCase()}.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <WhatsAppCTA message={`Hello, my booking reference is ${state.referenceId}.`} />
          <Link href="/inventory" className="rounded-none border border-zinc-300 bg-white px-5 py-3 text-sm font-bold hover:border-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            Back to sample inventory
          </Link>
        </div>
      </div>
    );
  }

  const err = (name: string) =>
    fieldErrors[name] ? (
      <p id={`${name}-error`} role="alert" className="mt-1.5 text-sm font-medium text-brand-dark">{fieldErrors[name]}</p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-none border border-zinc-200 bg-white p-6 shadow-card sm:p-8" aria-label="Booking enquiry form">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className={labelCls}>Full name *</label>
          <input id="fullName" name="fullName" autoComplete="name" required aria-invalid={Boolean(fieldErrors.fullName)} aria-describedby={fieldErrors.fullName ? "fullName-error" : undefined} className={inputCls} placeholder="Your name" />
          {err("fullName")}
        </div>
        <div>
          <label htmlFor="whatsapp" className={labelCls}>WhatsApp number *</label>
          <input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" required aria-invalid={Boolean(fieldErrors.whatsapp)} aria-describedby={fieldErrors.whatsapp ? "whatsapp-error" : undefined} className={inputCls} placeholder="+256 7XX XXX XXX" />
          {err("whatsapp")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="email" className={labelCls}>Email <span className="font-medium text-zinc-500">(optional)</span></label>
          <input id="email" name="email" type="email" autoComplete="email" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "email-error" : undefined} className={inputCls} placeholder="you@example.com" />
          {err("email")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="carId" className={labelCls}>Car of interest * <span className="font-medium text-zinc-500">({SAMPLE_LABEL})</span></label>
          <select id="carId" name="carId" value={carId} onChange={(e) => setCarId(e.target.value)} aria-invalid={Boolean(fieldErrors.carId)} aria-describedby={fieldErrors.carId ? "carId-error" : undefined} className={inputCls}>
            <option value="sourcing-request">Source a car for me (describe it below)</option>
            {cars.map((c) => (
              <option key={c.id} value={c.id}>
                {c.year} {c.make} {c.model} {c.trim} — sample {formatUgx(c.samplePriceUgx)}
              </option>
            ))}
          </select>
          {selected ? (
            <p className="mt-2 text-sm text-zinc-600">
              Selected sample: {selected.year} {selected.make} {selected.model} · {selected.mileageKm.toLocaleString("en-US")} km · sample price {formatUgx(selected.samplePriceUgx)} (demo, not a quote).{" "}
              <Link href={`/inventory/${selected.id}`} className="font-bold text-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">View sample listing</Link>
            </p>
          ) : null}
          {err("carId")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="budgetUgx" className={labelCls}>Budget (UGX) *</label>
          <select id="budgetUgx" name="budgetUgx" required defaultValue="" aria-invalid={Boolean(fieldErrors.budgetUgx)} aria-describedby={fieldErrors.budgetUgx ? "budgetUgx-error" : undefined} className={inputCls}>
            <option value="" disabled>Select a budget range</option>
            {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          {err("budgetUgx")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="message" className={labelCls}>Message <span className="font-medium text-zinc-500">(optional)</span></label>
          <textarea id="message" name="message" rows={4} maxLength={1000} className={inputCls} placeholder="Preferred colour, timeline, questions — or the exact model you want sourced…" />
        </div>
      </div>

      {/* Honeypot: hidden from humans, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="website">Website (leave empty)</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p className="mt-6 rounded-none bg-smoke px-4 py-3 text-sm text-zinc-600">
        No ID or passport upload in this prototype — document handling is a
        Phase 1 production decision with private, access-controlled storage.
        No payment is taken here; this form only sends an enquiry.
      </p>

      {state.kind === "error" ? (
        <p ref={errorRef} tabIndex={-1} role="alert" className="mt-5 rounded-none bg-brand-soft px-4 py-3 text-sm font-semibold text-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">{state.message}</p>
      ) : null}

      <button
        type="submit" disabled={state.kind === "sending"}
        className="mt-6 w-full rounded-none bg-brand px-6 py-4 font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
      >
        {state.kind === "sending" ? "Sending enquiry…" : "Send booking enquiry"}
      </button>
      <p className="mt-3 text-center text-xs text-zinc-500">
        By sending, you agree to be contacted about this enquiry. Prototype — sample inventory only.
      </p>
    </form>
  );
}
