import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CarCard from "@/components/CarCard";
import CarVisual from "@/components/CarVisual";
import { WhatsAppCTA } from "@/components/Chrome";
import { cars, formatUgx, getCar } from "@/lib/cars";
import { SAMPLE_LABEL, SAMPLE_PRICE_NOTE } from "@/lib/site";

export function generateStaticParams() {
  return cars.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const car = getCar((await params).id);
  if (!car) return { title: "Car not found" };
  const title = `${car.year} ${car.make} ${car.model} ${car.trim} (Sample)`;
  const description = `Sample listing — demo only: ${car.year} ${car.make} ${car.model}, ${car.engine}, ${car.mileageKm.toLocaleString("en-US")} km, sample price ${formatUgx(car.samplePriceUgx)}. Not real stock.`;
  return {
    title,
    description,
    alternates: { canonical: `/inventory/${car.id}` },
    openGraph: {
      type: "website",
      url: `/inventory/${car.id}`,
      images: ["/opengraph-image"],
      title: `${title} | Rana Japan International`,
      description,
    },
    twitter: { card: "summary_large_image", title: `${title} | Rana Japan International`, description, images: ["/twitter-image"] },
  };
}

export default async function CarDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const car = getCar((await params).id);
  if (!car) notFound();
  const title = `${car.year} ${car.make} ${car.model} ${car.trim}`;
  const related = cars.filter((c) => c.id !== car.id && (c.make === car.make || c.bodyType === car.bodyType)).slice(0, 3);

  const specs: [string, string][] = [
    ["Make", car.make], ["Model", `${car.model} ${car.trim}`], ["Year", String(car.year)],
    ["Body type", car.bodyType], ["Fuel", car.fuel], ["Transmission", car.transmission],
    ["Engine", car.engine], ["Mileage", `${car.mileageKm.toLocaleString("en-US")} km (sample)`],
    ["Colour", car.colour], ["Drive", car.drive], ["Seats", String(car.seats)],
    ["Auction / inspection grade", car.grade], ["Status", car.status],
    ["Sample price", `${formatUgx(car.samplePriceUgx)} — ${SAMPLE_PRICE_NOTE}`],
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <nav aria-label="Breadcrumb" className="text-sm font-medium text-zinc-500">
        <Link href="/" className="hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">Home</Link> <span aria-hidden="true">/</span>{" "}
        <Link href="/inventory" className="hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">Inventory</Link> <span aria-hidden="true">/</span>{" "}
        <span aria-current="page" className="text-ink">{title}</span>
      </nav>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-brand px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">{SAMPLE_LABEL}</span>
        <span className="rounded-full bg-smoke px-3 py-1 text-xs font-bold uppercase tracking-wide text-zinc-600">{car.status}</span>
      </div>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-3 text-lg text-zinc-600">
        {car.mileageKm.toLocaleString("en-US")} km · {car.engine} · {car.transmission} · {car.fuel} · {car.drive}
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0">
          <figure className="overflow-hidden rounded-none ring-1 ring-zinc-200">
            <div className="aspect-[16/9]">
              <CarVisual bodyType={car.bodyType} swatch={car.swatch} title={title} view="Side" />
            </div>
            <figcaption className="bg-smoke px-5 py-3 text-sm text-zinc-600">
              Gallery placeholder — sample illustrations, not photos of a real car. Real photos, auction sheet and inspection report are added for live stock.
            </figcaption>
          </figure>
          <div className="mt-4 grid grid-cols-2 gap-4">
            {["Front ¾", "Rear ¾"].map((view) => (
              <figure key={view} className="overflow-hidden rounded-none ring-1 ring-zinc-200">
                <div className="aspect-[16/9]">
                  <CarVisual bodyType={car.bodyType} swatch={car.swatch} title={title} view={view} />
                </div>
                <figcaption className="bg-smoke px-4 py-2 text-xs font-medium text-zinc-600">Sample {view} view — illustration</figcaption>
              </figure>
            ))}
          </div>

          <h2 className="mt-12 text-2xl font-extrabold tracking-tight">Specifications (sample)</h2>
          <div className="mt-5 overflow-x-auto rounded-none border border-zinc-200">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Sample specifications for {title}</caption>
              <tbody>
                {specs.map(([k, v], i) => (
                  <tr key={k} className={i % 2 ? "bg-smoke" : "bg-white"}>
                    <th scope="row" className="w-2/5 px-5 py-3.5 font-bold text-zinc-600">{k}</th>
                    <td className="break-words px-5 py-3.5 font-semibold">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mt-12 text-2xl font-extrabold tracking-tight">Highlights (sample spec)</h2>
          <ul className="mt-4 space-y-2.5">
            {car.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-zinc-700">
                <span aria-hidden="true" className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand text-[11px] font-black text-white">✓</span>
                {h}
              </li>
            ))}
          </ul>
        </div>

        <aside className="h-fit min-w-0 rounded-none border border-zinc-200 bg-white p-7 shadow-card lg:sticky lg:top-36" aria-label="Booking panel">
          <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Sample price — demo</p>
          <p className="mt-1 break-words text-2xl font-black tracking-tight sm:text-3xl">{formatUgx(car.samplePriceUgx)}</p>
          <p className="mt-1 text-sm font-medium text-brand-dark">{SAMPLE_PRICE_NOTE}. Final landed cost is confirmed in writing before any commitment.</p>
          <ul className="mt-6 space-y-2.5 border-t border-zinc-100 pt-6 text-sm text-zinc-600">
            <li>No payment taken on this website</li>
            <li>Enquiry reference ID issued instantly</li>
            <li>Reply on WhatsApp (number to confirm)</li>
            <li>Deposit &amp; timeline terms: to confirm</li>
          </ul>
          <div className="mt-7 flex flex-col gap-3">
            <Link href={`/book?car=${car.id}`} className="rounded-none bg-brand px-6 py-3.5 text-center font-bold text-white transition hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2">
              Book this sample car
            </Link>
            <WhatsAppCTA message={`Hello Rana Japan International, I am asking about the ${title} (sample listing).`} className="w-full" />
            <Link href="/inventory" className="rounded-none border border-zinc-300 px-6 py-3 text-center text-sm font-bold transition hover:border-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              Back to sample inventory
            </Link>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <div className="mt-20">
          <h2 className="text-3xl font-extrabold tracking-tight">More sample cars</h2>
          <p className="mt-2 text-zinc-600">{SAMPLE_LABEL} — sample prices, not quotes.</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((c) => <CarCard key={c.id} car={c} />)}
          </div>
        </div>
      )}
    </section>
  );
}
