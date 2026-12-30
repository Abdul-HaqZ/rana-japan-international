import Link from "next/link";
import { formatUgx, type Car } from "@/lib/cars";
import { SAMPLE_LABEL, SAMPLE_PRICE_NOTE } from "@/lib/site";
import CarVisual from "./CarVisual";

export default function CarCard({ car }: { car: Car }) {
  const title = `${car.year} ${car.make} ${car.model}`;
  return (
    <article className="tilt group flex h-full flex-col overflow-hidden rounded-none border border-zinc-200 bg-white shadow-card hover:shadow-lift">
      <Link href={`/inventory/${car.id}`} className="relative block aspect-[16/9] focus:outline-none focus-visible:ring-4 focus-visible:ring-brand/60" aria-label={`${title} — sample listing details`}>
        <CarVisual bodyType={car.bodyType} swatch={car.swatch} title={title} />
        <span className="absolute left-3 top-3 rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
          {SAMPLE_LABEL}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
          {car.status}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="text-lg font-bold leading-snug text-ink">
            <Link href={`/inventory/${car.id}`} className="hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              {title} <span className="font-semibold text-zinc-500">{car.trim}</span>
            </Link>
          </h3>
          <p className="mt-1 text-sm text-zinc-600">
            {car.mileageKm.toLocaleString("en-US")} km · {car.engine} · {car.transmission} · {car.fuel}
          </p>
          <p className="text-sm text-zinc-500">{car.bodyType} · {car.drive} · {car.seats} seats · {car.grade}</p>
        </div>
        <div className="mt-auto">
          <p className="text-xl font-extrabold tracking-tight text-ink">{formatUgx(car.samplePriceUgx)}</p>
          <p className="text-xs font-medium text-brand-dark">{SAMPLE_PRICE_NOTE}</p>
          <div className="mt-4 flex gap-2">
            <Link href={`/inventory/${car.id}`} className="flex-1 rounded-none border border-zinc-300 px-3 py-2.5 text-center text-sm font-semibold text-ink transition hover:border-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              View details
            </Link>
            <Link href={`/book?car=${car.id}`} className="flex-1 rounded-none bg-brand px-3 py-2.5 text-center text-sm font-bold text-white transition hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2">
              Book enquiry
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
