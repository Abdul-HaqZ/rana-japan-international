import type { Metadata } from "next";
import { Suspense } from "react";
import BookingForm from "@/components/BookingForm";
import { WhatsAppCTA } from "@/components/Chrome";
import { SAMPLE_LABEL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Booking Enquiry",
  description:
    "Send a booking enquiry for a Japanese car import to Uganda: name, WhatsApp, car of interest and budget. Prototype with sample inventory — no payment taken.",
  alternates: { canonical: "/book" },
  openGraph: {
    type: "website",
    url: "/book",
    images: ["/opengraph-image"],
    title: "Booking Enquiry — Rana Japan International",
    description: "Prototype booking enquiry for a Japanese car import to Uganda. Sample inventory, no payment taken.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Booking Enquiry — Rana Japan International",
    description: "Send a booking enquiry — prototype with sample inventory, no payment taken.",
    images: ["/twitter-image"],
  },
};

export default function BookPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-dark">
            {SAMPLE_LABEL}
          </p>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Book a car</h1>
          <p className="mt-4 text-lg leading-relaxed text-zinc-600">
            Tell us which car you want — from the sample inventory or sourced
            to order from Japan — and your budget. You get a reference ID
            instantly, and the reply comes on WhatsApp.
          </p>
          <ol className="mt-8 space-y-5">
            {[
              ["Send the enquiry", "Under two minutes. No account, no payment, no ID upload."],
              ["Keep your reference", "Quote your RJI reference in every follow-up message."],
              ["Confirm on WhatsApp", "Availability, full landed cost and deposit terms confirmed directly (terms to confirm with the owner)."],
            ].map(([t, b], i) => (
              <li key={t} className="flex gap-4">
                <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand font-black text-white">{i + 1}</span>
                <div>
                  <h2 className="font-bold">{t}</h2>
                  <p className="mt-0.5 text-sm leading-relaxed text-zinc-600">{b}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <p className="mb-3 text-sm font-semibold text-zinc-600">Prefer to chat first?</p>
            <WhatsAppCTA />
          </div>
        </div>
        <Suspense fallback={<p className="text-zinc-600">Loading booking form…</p>}>
          <BookingForm />
        </Suspense>
      </div>
    </section>
  );
}
