"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

/* ---------- Reveal on scroll (story chapters) ---------- */
export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`reveal ${on ? "reveal-on" : ""} ${className}`}>{children}</div>;
}

/* ---------- Landed-cost calculator (illustrative) ---------- */
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
export function LandedCalculator() {
  const [fob, setFob] = useState(4500);
  const [freight, setFreight] = useState(1000);
  const [clearing, setClearing] = useState(2800);
  const [age, setAge] = useState(7);
  const [rate, setRate] = useState(3700);
  const r = useMemo(() => {
    const cif = fob + freight + 80;
    const duty = cif * 0.25;
    const envRate = age >= 9 ? 0.50 : 0;
    const env = cif * envRate;
    const vat = (cif + duty) * 0.18;
    const other = cif * (0.06 + 0.015 + 0.01);
    const taxes = duty + env + vat + other;
    const total = cif + taxes + clearing + 350;
    return { cif, duty, env, envRate, vat, other, taxes, total };
  }, [fob, freight, clearing, age]);
  const rows: [string, number, string][] = [
    ["Car in Japan (FOB)", fob, "What the auction/dealer charges"],
    ["Freight + insurance to Mombasa", freight + 80, "RoRo ship, Japan → Kenya"],
    ["URA taxes & duties (estimate)", r.taxes, "Duty 25% · VAT 18% on value+duty · WHT 6% · infrastructure 1.5% · declaration 1%" + (r.env ? ` · environmental levy ${r.envRate * 100}% (age 9+)` : "")],
    ["Clearing + Mombasa → Kampala", clearing, "Agent, port, bond, road transport"],
    ["Registration & plates (est.)", 350, "Logbook and number plates"],
  ];
  const slider = (label: string, v: number, set: (n: number) => void, min: number, max: number, step: number, fmt: (n: number) => string) => (
    <label className="block">
      <span className="flex justify-between text-sm font-bold text-ink"><span>{label}</span><span className="text-brand-dark">{fmt(v)}</span></span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} className="calc-range" aria-label={label} aria-valuetext={fmt(v)} />
    </label>
  );
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-5 rounded-none bg-white p-6 shadow-card sm:p-8">
        <p className="rounded-none bg-brand-soft px-4 py-3 text-sm font-semibold text-brand-dark">Play with the sliders — sample numbers only, for a passenger car. URA taxes your car on its own assessed customs value, not the invoice, so a written quote on your exact car is the real number. Rates follow URA guidance; they can change — <a href="https://ura.go.ug/en/import-export-faqs/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">check URA</a> before you commit.</p>
        {slider("Car price in Japan (FOB)", fob, setFob, 1500, 20000, 250, usd)}
        {slider("Shipping to Mombasa", freight, setFreight, 600, 2000, 50, usd)}
        {slider("Clearing + transport to Kampala", clearing, setClearing, 1500, 4500, 100, usd)}
        {slider("Car age at import", age, setAge, 3, 14, 1, (n) => `${n} years`)}
        {slider("Exchange rate (UGX per $1)", rate, setRate, 3000, 4500, 50, (n) => n.toLocaleString())}
        {age >= 9 && <p className="rounded-none bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">Age trap: from 9 years old, Uganda adds a 50% environmental levy on passenger cars — watch the total jump. Cars 15 years or older generally cannot be imported at all. A younger car often lands cheaper overall.</p>}
      </div>
      <div className="rounded-none bg-ink p-6 text-white shadow-lift sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-red-300">Estimated landed cost · Kampala</p>
        <p className="mt-2 text-4xl font-black leading-none sm:text-5xl">{usd(r.total)}</p>
        <p className="mt-2 text-lg font-bold text-zinc-300">≈ UGX {Math.round(r.total * rate).toLocaleString("en-US")}</p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">Sample estimate — not a quote</p>
        <div className="mt-7 space-y-4">
          {rows.map(([label, v, note]) => (
            <div key={label}>
              <div className="flex items-baseline justify-between gap-3 text-sm"><span className="font-bold">{label}</span><span className="font-extrabold">{usd(v)}</span></div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${Math.max(3, (v / r.total) * 100)}%` }} /></div>
              <p className="mt-1 text-xs text-zinc-400">{note}</p>
            </div>
          ))}
        </div>
        <p className="mt-7 border-t border-white/10 pt-5 text-sm leading-relaxed text-zinc-300">No surprises rule: before any deposit, you get this same breakdown in writing for your exact car — car, ship, taxes, clearing, plates. If a line changes, you hear it from us first. <span className="text-zinc-500">(Process to confirm with owner.)</span></p>
      </div>
    </div>
  );
}

/* ---------- Auction grade explainer ---------- */
const grades = [
  { g: "5 / 6", title: "Nearly new", body: "Showroom-fresh. Rare and priced like it — lovely if budget allows.", tone: "bg-zinc-900" },
  { g: "4.5", title: "Excellent", body: "Tiny marks, clean interior. The sweet spot for most buyers.", tone: "bg-zinc-700" },
  { g: "4", title: "Very good", body: "Minor scratches or wear, honestly noted on the sheet. Great value.", tone: "bg-zinc-500" },
  { g: "3.5", title: "Fair — inspect closely", body: "Visible wear or repairs. Only with eyes open and price to match.", tone: "bg-zinc-400" },
  { g: "3", title: "Rough", body: "Heavy wear or damage. We would show you why, and usually steer you away.", tone: "bg-[#8a0500]" },
  { g: "R / RA", title: "Repair-history car", body: "R / RA means structural repair history (RA is the lighter mark at some auction houses). Never hidden — you decide with full facts.", tone: "bg-brand" },
];
export function GradeExplainer() {
  const [i, setI] = useState(1);
  const g = grades[i];
  return (
    <div className="rounded-none bg-white p-6 shadow-card sm:p-8">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Auction grades">
        {grades.map((x, idx) => (
          <button key={x.g} type="button" aria-pressed={idx === i} onClick={() => setI(idx)}
            className={`rounded-full px-4 py-2.5 text-sm font-black transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${idx === i ? "bg-ink text-white scale-105" : "bg-smoke text-zinc-600 hover:bg-zinc-200"}`}>
            Grade {x.g}
          </button>
        ))}
      </div>
      <div key={g.g} aria-live="polite" className="grade-pop mt-7 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <div className={`grid h-24 w-24 shrink-0 place-items-center text-3xl font-black text-white ${g.tone}`} aria-hidden>{g.g}</div>
        <div>
          <h3 className="text-2xl font-black text-ink">Grade {g.g} — {g.title}</h3>
          <p className="mt-2 max-w-xl leading-relaxed text-zinc-600">{g.body}</p>
          <p className="mt-3 text-sm font-semibold text-zinc-600">Grades vary a little between auction houses — the sheet itself, with its damage map and interior grade, is the source of truth. Proposed policy: auction sheet + photos shared before you commit, mileage read from the sheet. <span className="font-normal">(To confirm with owner.)</span></p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Journey timeline ---------- */
const steps = [
  { icon: "01", title: "Japan auction", time: "Days 1–3", body: "We bid only on cars matching your grade, mileage and budget. You see the auction sheet first — no sheet, no bid." },
  { icon: "02", title: "Inspection & papers", time: "Week 1–2", body: "Export certificate, inspection (PVoC) and shipping booked. Copies shared with you on WhatsApp." },
  { icon: "03", title: "Ship to Mombasa", time: "25–35 days at sea", body: "RoRo vessel from Japan to Kenya. You get the ship name and arrival estimate, with updates if it slips." },
  { icon: "04", title: "Mombasa clearing", time: "3–7 days", body: "Transit bond through Kenya — Kenyan duty is not charged; Uganda taxes are paid in Uganda." },
  { icon: "05", title: "Road to Kampala", time: "3–7 days", body: "Carrier truck via Malaba/Busia border to Kampala. This leg is why 'landed cost' beats 'car price'." },
  { icon: "06", title: "Taxes, plates, keys", time: "5–10 days", body: "URA clearance, registration, number plates and logbook — then you drive. Total journey: roughly 7–10 weeks." },
];
export function Journey() {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="relative">
        <div aria-hidden className="absolute left-0 right-0 top-7 hidden h-1 rounded bg-white/15 md:block" />
        <div aria-hidden className="absolute left-0 top-7 hidden h-1 rounded bg-brand transition-all duration-700 md:block" style={{ width: `${(i / (steps.length - 1)) * 100}%` }} />
        <ol className="grid gap-3 sm:grid-cols-2 md:grid-cols-6">
          {steps.map((s, idx) => (
            <li key={s.title}>
              <button type="button" onClick={() => setI(idx)} aria-pressed={idx === i} className="group w-full text-left focus:outline-none">
                <span className={`relative z-10 grid h-14 w-14 place-items-center rounded-none text-base font-black transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-brand ${idx === i ? "bg-brand scale-110 shadow-lift" : idx < i ? "bg-zinc-900" : "bg-white/10 group-hover:bg-white/20"}`}>{idx < i ? "✓" : s.icon}</span>
                <span className={`mt-3 block text-sm font-black leading-snug ${idx === i ? "text-white" : "text-zinc-400"}`}>{s.title}</span>
                <span className="block text-xs font-semibold text-red-300">{s.time}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div key={i} aria-live="polite" className="grade-pop mt-8 rounded-none bg-white/5 p-6 ring-1 ring-white/10 sm:p-8">
        <h3 className="text-2xl font-black uppercase text-white"><span className="text-brand">{steps[i].icon}</span> {steps[i].title} <span className="text-base font-bold text-red-300">· {steps[i].time}</span></h3>
        <p className="mt-3 max-w-3xl leading-relaxed text-zinc-300">{steps[i].body}</p>
        <div className="mt-5 flex gap-3">
          <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="rounded-none bg-white/10 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-40 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">← Back</button>
          <button type="button" disabled={i === steps.length - 1} onClick={() => setI(i + 1)} className="rounded-none bg-brand px-4 py-2.5 text-sm font-bold text-white disabled:opacity-40 hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">Next stop →</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- FAQ chat ---------- */
const faqs = [
  { q: "“The car is $4,500 in Japan. Why is Kampala price higher?”", a: "Because the car price is only chapter one. Shipping, URA taxes (roughly half the customs value again, more for cars 9+ years old), clearing, road transport and plates complete the story. Try the calculator above — then ask us for your exact written breakdown before any deposit." },
  { q: "“How do I know the mileage is real?”", a: "Japanese auctions grade every car and record mileage on the auction sheet. We share that sheet and photos before you commit, and the export documents travel with the car. If a sheet is missing, treat that as a red flag — from anyone." },
  { q: "“Is my deposit safe?”", a: "Fair question — it is your money. Deposit amount, what it covers, refund terms and receipts must be agreed in writing before payment. (Owner to confirm exact policy; this site takes no payment.)" },
  { q: "“How long until I drive it?”", a: "Roughly 7–10 weeks from winning the auction: 1–2 weeks in Japan, 25–35 days at sea to Mombasa, then clearing, road to Kampala, URA taxes and plates. Ships slip sometimes — you get updates, not silence." },
  { q: "“What papers do I get?”", a: "Export certificate from Japan, bill of lading, inspection certificate, URA clearance, registration and logbook in your name. Keep copies of everything; we walk you through each document. (Exact bundle to confirm.)" },
  { q: "“Will spare parts and service be a problem?”", a: "Choose common models (Toyota, Nissan, Honda, Subaru) and parts are widely available in Uganda. Rare trims and some hybrids need a parts conversation before buying — ask us first, we will tell you plainly." },
  { q: "“Petrol, diesel or hybrid for my roads?”", a: "Town + fuel budget: hybrid or small petrol. Upcountry, loads, rough roads: diesel SUV/pickup with clearance. Tell us your routes and weekly fuel budget — matching the car to your life beats matching it to a photo." },
  { q: "“Can I buy a car already in Uganda instead?”", a: "Yes — yard stock means see it, inspect it, drive sooner. Importing to order means wider choice and known auction history, but waiting. Browse sample cars here; real yard stock replaces them at launch." },
];
export function FaqChat() {
  const [open, setOpen] = useState(0);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <div className="flex flex-col gap-2.5" role="group" aria-label="Customer questions">
        {faqs.map((f, idx) => (
          <button key={f.q} type="button" aria-pressed={idx === open} onClick={() => setOpen(idx)}
            className={`rounded-none px-5 py-4 text-left text-[15px] font-bold leading-snug transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${idx === open ? "bg-ink text-white shadow-lift" : "bg-white text-zinc-700 shadow-card hover:-translate-y-0.5"}`}>
            {f.q}
          </button>
        ))}
      </div>
      <div className="h-fit rounded-none bg-white p-6 shadow-card sm:p-8 lg:sticky lg:top-36">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-none bg-brand text-lg font-black italic text-white" aria-hidden>R</span>
          <div><p className="font-black text-ink">Rana Japan answers</p><p className="text-xs font-semibold text-emerald-700">● Plain language, no pressure</p></div>
        </div>
        <div key={open} aria-live="polite" className="grade-pop mt-6 rounded-none rounded-tl-md bg-smoke p-5 leading-relaxed text-zinc-700">{faqs[open].a}</div>
        <p className="mt-5 text-sm text-zinc-600">Still unsure? That is exactly what WhatsApp is for — ask before you pay anyone anything. <span className="font-semibold text-brand-dark">Number to confirm.</span></p>
      </div>
    </div>
  );
}
