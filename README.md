# Rana Japan International — Prototype Website

Pitch prototype by **EvolveMyCo** for Rana Japan International, a Japanese car
import business serving Uganda. Built from the v1 roadmap in
`RanaJapanInternational.docx` (Next.js + Tailwind + Supabase-ready).

> **Honesty note:** there are no confirmed business facts yet. All 12 cars are
> **sample inventory — demo** with **sample UGX prices**, labelled as such on
> every card, page and API response. There are no invented testimonials, sales
> figures, locations, phone numbers or email addresses — contact details are
> explicit placeholders. Car visuals are SVG illustrations, not photos.

## Run it

```bash
cd site
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run build && npm start   # production build
```

No environment variables are needed for the prototype (see `.env.example`).

## What's inside

| Route | What it does |
|---|---|
| `/` | Hero (Japanese cars for Uganda, WhatsApp CTA placeholder), featured sample cars, browse by make/body, why-buy, 5-step import process, how booking works, about placeholder, contact placeholder, FAQ |
| `/inventory` | 12 sample cars with client filters: search, make, year range, body type, fuel, transmission + sorting. `?make=` / `?body=` deep links from the homepage |
| `/inventory/[id]` | Specs table, SVG gallery placeholder (labelled sample), highlights, booking + WhatsApp CTAs, related sample cars |
| `/book` | Booking enquiry form (name, WhatsApp, optional email, car of interest / sourcing request, budget, message). `?car=<id>` preselects a car |
| `POST /api/bookings` | Validation, honeypot, time-trap (≥2.5 s), per-IP rate limit (5/10 min), sanitisation, reference ID (`RJI-XXXXXX`), local JSON storage seam |
| `GET /api/cars` | Sample inventory JSON with the same filters (`sample: true` in every response) |

Sample cars: Toyota Harrier / Prado / Premio / Corolla Fielder / Noah / Hilux,
Nissan X-Trail / Note e-POWER, Honda Vezel, Subaru Forester, Mitsubishi
Outlander PHEV, Mazda CX-5 — typical Uganda imports, with year, mileage,
engine and grade placeholder ("Grade TBC (sample)").

Landed-cost calculator basis (passenger car, per URA Import & Export FAQs,
checked 2026-12-30): import duty 25% of customs value, VAT 18% on
value + duty, withholding tax 6%, infrastructure levy 1.5%, import
declaration fee 1%, environmental levy nil under 9 years and 50% at
9–15 years (15+ generally not importable). URA assesses its own customs
value, not the invoice — the calculator is a learning estimate, not a quote,
and rates must be re-checked with URA/a clearing agent before launch.

Also: SEO metadata + canonical + Open Graph/Twitter (generated, sample-labelled
share image) per page, `AutoDealer` JSON-LD **without**
address/phone (TODO fields in `app/layout.tsx` — never fabricate them),
`sitemap.xml`, `robots.txt` (**search engines blocked until
`NEXT_PUBLIC_SITE_INDEXABLE=true`** — set only at real launch with real stock),
security headers (CSP, frame denial, etc. in
`next.config.mjs`), skip link, labelled forms, `aria-live` filter counts,
`prefers-reduced-motion` support, mobile-first layout, system fonts only,
no external images or CDNs. Brand red `#E10600`.

**No ID/passport upload** in the prototype — that is a Phase 1 production
decision (private storage, signed URLs, retention policy; see
`../SUPABASE-SCHEMA.md`).

## Placeholders the owner (uncle) must confirm before launch

1. WhatsApp Business number → set `NEXT_PUBLIC_WHATSAPP_NUMBER` (digits, intl
   format) and every WhatsApp CTA becomes a real `wa.me` link automatically.
2. Phone, email, showroom/yard location (+ map), opening hours.
3. Real stock: photos, auction/inspection grades, mileage, landed prices in
   UGX, availability — replaces all 12 sample cars in `lib/cars.ts`.
4. Business story for About (history, Japan sourcing partners) and real
   customer testimonials (with permission) — none are shown until then.
5. Commercial terms: deposit amount/method, shipping route & timeline,
   customs/registration scope, warranty/support policy.
6. Domain name → `NEXT_PUBLIC_SITE_URL`; then add address/phone/hours to the
   JSON-LD in `app/layout.tsx`.
7. Whether ID upload is wanted at all (Phase 1 decision, see above).

## Supabase migration (Phase 1)

Full schema, RLS policies, storage buckets and step-by-step migration:
[`../SUPABASE-SCHEMA.md`](../SUPABASE-SCHEMA.md) (sibling document — cars,
car_images, bookings, testimonials, blogs, staff roles, analytics views).
Short version: public read on `available` cars only; bookings are
insert-only for the public and submitted through the `submit_booking()` RPC
(which returns the `RJI-XXXXXX` reference code); ID documents, if ever
enabled, go to a private bucket with signed URLs. The prototype's
`saveBooking()` (`lib/bookings.ts`) is the single seam to swap for that RPC
call; local JSON storage is demo-only (serverless filesystems are ephemeral).
Note the schema stores budget as `budget_ugx bigint` — the prototype's
budget-range string maps to a representative value or a range label column
at migration time (owner decision).

## Deploy to Vercel

1. Push `site/` to a Git repo (or run `npx vercel` inside `site/`).
2. Import in Vercel — framework preset **Next.js**, root directory `site/`
   if the repo root is the parent folder. No build settings to change.
3. Set env vars when known: `NEXT_PUBLIC_SITE_URL`,
   `NEXT_PUBLIC_WHATSAPP_NUMBER` (later `SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY` — server-only). Set
   `NEXT_PUBLIC_SITE_INDEXABLE=true` only once real stock/details replace the
   samples, otherwise the sample listings stay out of search results.
4. Deploy, then check `/`, `/inventory`, a car page, and submit a test
   booking. Note: on Vercel the local JSON booking store is ephemeral —
   wire Supabase before taking real enquiries.

## Roadmap after v1 (from the source document)

v2 animations (reduced-motion already respected) · v3 API (cars/bookings
endpoints already stubbed) · v4 Supabase RLS/storage · v5 admin dashboard ·
v6 analytics + customer booking tracker · v7 multi-admin roles + blog CMS.
