import dynamic from "next/dynamic";
import Link from "next/link";
import CarCard from "@/components/CarCard";
import { WhatsAppCTA } from "@/components/Chrome";
import { Reveal } from "@/components/Interactive";
// Below-the-fold widgets are code-split so first paint stays light.
const LandedCalculator = dynamic(() => import("@/components/Interactive").then((m) => m.LandedCalculator));
const GradeExplainer = dynamic(() => import("@/components/Interactive").then((m) => m.GradeExplainer));
const Journey = dynamic(() => import("@/components/Interactive").then((m) => m.Journey));
const FaqChat = dynamic(() => import("@/components/Interactive").then((m) => m.FaqChat));
import CarStage from "@/components/CarStage";
import { cars } from "@/lib/cars";
import { SAMPLE_LABEL, site } from "@/lib/site";

const featured = cars.filter((c) => c.featured).slice(0, 6);
const pains = [
  { icon: "01", title: "“What is the REAL total?”", body: "Car + ship + URA taxes + clearing + plates — one written breakdown before any deposit.", href: "#calculator", cta: "Try the calculator" },
  { icon: "02", title: "“Is the mileage honest?”", body: "Auction sheet first, grade explained in plain language, photos before you commit.", href: "#grades", cta: "Decode the grades" },
  { icon: "03", title: "“Where is my car?”", body: "Japan → Mombasa → Kampala, stop by stop, with honest timelines and updates.", href: "#journey", cta: "Follow the journey" },
  { icon: "04", title: "“Is my deposit safe?”", body: "Terms in writing, receipts for everything, no payment taken on this website.", href: "#faq", cta: "Ask the hard questions" },
];

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`text-xs font-black uppercase tracking-[0.24em] ${light ? "text-red-300" : "text-brand"}`}>{children}</p>;
}

export default function HomePage() {
  return (
    <>
      {/* HERO — procedural 3D car, scroll chapters, paint configurator */}
      <CarStage />
      <div className="overflow-hidden border-t border-white/10 bg-[#0a0a0c] py-4 text-white" aria-hidden>
        <div className="marquee text-xs font-bold uppercase tracking-[0.28em] text-zinc-400">
          {[0, 1].map((n) => <span key={n} className="flex gap-10">{["Toyota", "Nissan", "Honda", "Subaru", "Mitsubishi", "Mazda", "Auction checked", "Mombasa to Kampala", "Written landed cost"].map((w) => <span key={w}>{w} <span className="text-brand">/</span></span>)}</span>)}
        </div>
      </div>

      {/* PAIN POINTS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24" id="why-buy">
        <Reveal>
          <Eyebrow>Built around your worries</Eyebrow>
          <h2 className="mt-3 max-w-3xl text-4xl font-black uppercase leading-[1.02] tracking-tight sm:text-5xl">Every car site shows cars.<br />This one answers first.</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pains.map((p, i) => (
            <Reveal key={p.title} delay={i * 90}>
              <article className="tilt flex h-full flex-col rounded-none bg-white p-6 shadow-card hover:shadow-lift">
                <span className="text-sm font-black tracking-[0.3em] text-brand" aria-hidden>{p.icon}</span>
                <h3 className="mt-4 text-xl font-black leading-snug">{p.title}</h3>
                <p className="mt-2 flex-1 leading-relaxed text-zinc-600">{p.body}</p>
                <Link href={p.href} className="mt-5 font-bold text-brand hover:text-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">{p.cta} →</Link>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-sm text-zinc-600">These are the proposed service promises for launch — each one is to confirm with the owner before it is offered for real.</p>
      </section>

      {/* CALCULATOR */}
      <section className="bg-smoke" id="calculator">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <Reveal>
            <Eyebrow>No-surprises calculator</Eyebrow>
            <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">The car is cheap. Landing it is the story.</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-600">Move the sliders and watch where money really goes — especially the age trap. Sample rates for learning; a real quote is calculated on your exact car.</p>
          </Reveal>
          <Reveal delay={120} className="mt-10"><LandedCalculator /></Reveal>
        </div>
      </section>

      {/* GRADES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24" id="grades">
        <Reveal>
          <Eyebrow>Trust, decoded</Eyebrow>
          <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">Auction grades, in human language.</h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-600">Japan grades every auction car. Tap a grade — this is exactly what we will explain on your car&apos;s sheet before you pay anything.</p>
        </Reveal>
        <Reveal delay={120} className="mt-10"><GradeExplainer /></Reveal>
      </section>

      {/* JOURNEY */}
      <section className="relative overflow-hidden bg-[#0a0a0c] text-white" id="journey">
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <Reveal>
            <Eyebrow light>Follow your car</Eyebrow>
            <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">Japan auction → your driveway.</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-300">Tap each stop. Roughly 7–10 weeks, six chapters, updates at every one — no silent months. <span className="text-zinc-400">(Timelines are rough estimates; the process is to confirm with the owner.)</span></p>
          </Reveal>
          <Reveal delay={120} className="mt-12"><Journey /></Reveal>
        </div>
        <div aria-hidden className="road-lines relative" />
      </section>

      {/* INVENTORY */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24" id="inventory">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Sample showroom</Eyebrow>
              <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">Sample cars to explore.</h2>
              <p className="mt-3 max-w-2xl text-lg text-zinc-600">{SAMPLE_LABEL} — illustrations and sample prices show the layout. Real photos, auction sheets and landed prices slot into the same cards at launch.</p>
            </div>
            <Link href="/inventory" className="rounded-none bg-ink px-6 py-3.5 font-bold text-white transition hover:bg-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">All sample cars + filters →</Link>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((c, i) => <Reveal key={c.id} delay={(i % 3) * 90}><CarCard car={c} /></Reveal>)}
        </div>
      </section>

      {/* FAQ CHAT */}
      <section className="bg-smoke" id="faq">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <Reveal>
            <Eyebrow>Questions, answered fun</Eyebrow>
            <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">Ask like a customer. We answer like family.</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-600">General guidance for importing to Uganda — exact terms, timelines and documents are confirmed with the owner for your car.</p>
          </Reveal>
          <Reveal delay={120} className="mt-10"><FaqChat /></Reveal>
        </div>
      </section>

      {/* ABOUT + CONTACT */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24" id="about">
        <Reveal className="min-w-0">
          <Eyebrow>About</Eyebrow>
          <h2 className="mt-3 text-4xl font-black uppercase leading-[1.02] tracking-tight">A family business, organised like one.</h2>
          <p className="mt-5 text-lg leading-relaxed text-zinc-600">
            Rana Japan International imports Japanese vehicles for Uganda. The founding story,
            years in business and showroom location are the owner&apos;s to tell — this prototype
            leaves those spaces respectfully blank rather than inventing them.
          </p>
          <ul className="mt-6 space-y-3 font-semibold text-zinc-700">
            <li>Auction sheet before commitment <span className="font-normal text-zinc-500">(to confirm)</span></li>
            <li>Written landed-cost breakdown <span className="font-normal text-zinc-500">(to confirm)</span></li>
            <li>WhatsApp updates at every journey stop <span className="font-normal text-zinc-500">(to confirm)</span></li>
            <li>Webale — thank you for considering us <span className="font-normal text-zinc-500">(Luganda draft)</span></li>
          </ul>
        </Reveal>
        <Reveal delay={120} className="min-w-0">
          <div className="rounded-none bg-ink p-7 text-white shadow-lift sm:p-9" id="contact">
            <Eyebrow light>Start here</Eyebrow>
            <h2 className="mt-3 text-3xl font-black leading-tight">Tell us the car in your head.</h2>
            <p className="mt-3 leading-relaxed text-zinc-300">Model, budget, town — two minutes, no account, no payment. You get a reference ID instantly and a human reply on WhatsApp.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/book" className="flex-1 rounded-none bg-brand px-6 py-3.5 text-center font-bold text-white transition hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-white">Book / sourcing enquiry</Link>
              <WhatsAppCTA message="Hello Rana Japan International, I am looking for a car." className="flex-1" />
            </div>
            <ul className="mt-7 space-y-2 border-t border-white/10 pt-6 text-sm text-zinc-400">
              <li>{site.contact.phone}</li><li>{site.contact.email}</li>
              <li>{site.contact.location}</li><li>{site.contact.hours}</li>
            </ul>
          </div>
        </Reveal>
      </section>
    </>
  );
}
