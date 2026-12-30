import Link from "next/link";
import { SAMPLE_LABEL, site, whatsappConfigured, whatsappHref } from "@/lib/site";

const nav = [
  { href: "/inventory", label: "Inventory" },
  { href: "/#calculator", label: "Landed cost" },
  { href: "/#grades", label: "Auction grades" },
  { href: "/#journey", label: "Journey" },
  { href: "/#faq", label: "Questions" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand" aria-label="Rana Japan International — home">
      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-none bg-brand text-lg font-black italic text-white">R</span>
      <span className="leading-tight">
        <span className="block text-[15px] font-extrabold tracking-tight text-white">Rana Japan</span>
        <span className="block text-[11px] font-bold uppercase tracking-[0.22em] text-zinc-400">International</span>
      </span>
    </Link>
  );
}

export function WhatsAppCTA({ message, className = "" }: { message?: string; className?: string }) {
  const configured = whatsappConfigured;
  return (
    <a
      href={whatsappHref(message)}
      {...(configured ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-flex max-w-full items-center justify-center gap-2 rounded-none bg-[#0E7340] px-4 py-3 text-[13px] sm:px-5 sm:text-sm font-bold text-white transition hover:bg-[#0A5C33] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7340] focus-visible:ring-offset-2 ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.1Z"/></svg>
      {configured ? "Chat on WhatsApp" : site.whatsapp.label}
    </a>
  );
}

export function Header() {
  return (
    <header className="z-40 lg:sticky lg:top-0 border-b border-white/10 bg-[#0a0a0c]/95 backdrop-blur">
      <div className="bg-brand px-4 py-1.5 text-center text-[12px] font-bold uppercase tracking-wider text-white">
        Prototype — {SAMPLE_LABEL} · Business details to confirm
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="text-sm font-semibold text-zinc-200 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/inventory" className="hidden rounded-none px-3 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand min-[420px]:block lg:hidden">
            Cars
          </Link>
          <Link href="/book" className="whitespace-nowrap rounded-none bg-brand px-3.5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink">
            Book a car
          </Link>
        </div>
      </div>
      <nav aria-label="Sections" className="flex gap-5 overflow-x-auto px-4 pb-3 sm:px-6 lg:hidden">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className="whitespace-nowrap text-sm font-medium text-zinc-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-ink text-zinc-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            {site.tagline}. This is a pitch prototype: every car, price and
            business detail shown is a clearly labelled sample or placeholder
            until the owner confirms real information.
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand" href="/inventory">Sample inventory — demo</Link></li>
            <li><Link className="hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand" href="/book">Booking enquiry</Link></li>
            <li><Link className="hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand" href="/#journey">Import journey</Link></li>
            <li><Link className="hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand" href="/#faq">Questions answered</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Contact (placeholder)</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>{site.contact.phone}</li>
            <li>{site.contact.email}</li>
            <li>{site.contact.location}</li>
            <li>{site.contact.hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-zinc-400">
        © {new Date().getFullYear()} Rana Japan International — prototype by EvolveMyCo. {SAMPLE_LABEL}; no car or price on this site is a real offer.
      </div>
    </footer>
  );
}
