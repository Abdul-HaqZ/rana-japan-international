import { NextResponse, type NextRequest } from "next/server";
import { bodyTypes, cars, fuels, makes, transmissions } from "@/lib/cars";

/**
 * GET /api/cars — sample inventory as JSON (demo data, labelled as such).
 * Supports ?make=&body=&fuel=&transmission=&yearMin=&yearMax=&q=&sort=
 * sort: featured | price-asc | price-desc | year-desc | mileage-asc
 * Invalid filter values return 400 (never silently ignored).
 * Production: backed by Supabase `cars` table (see ../../SUPABASE-SCHEMA.md).
 */
const SORTS = ["featured", "price-asc", "price-desc", "year-desc", "mileage-asc"] as const;
type Sort = (typeof SORTS)[number];

function badRequest(error: string, allowed?: readonly string[]) {
  return NextResponse.json({ ok: false, sample: true, error, ...(allowed ? { allowed } : {}) }, { status: 400 });
}

/** Case-insensitive enum match; returns undefined when absent, null when invalid. */
function enumParam(p: URLSearchParams, name: string, allowed: readonly string[]): string | undefined | null {
  const raw = p.get(name);
  if (raw === null || raw === "") return undefined;
  return allowed.find((a) => a.toLowerCase() === raw.toLowerCase()) ?? null;
}

function yearParam(p: URLSearchParams, name: string): number | undefined | null {
  const raw = p.get(name);
  if (raw === null || raw === "") return undefined;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1990 && n <= 2100 ? n : null;
}

export function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const make = enumParam(p, "make", makes);
  if (make === null) return badRequest(`Unknown make "${p.get("make")}".`, makes);
  const body = enumParam(p, "body", bodyTypes);
  if (body === null) return badRequest(`Unknown body type "${p.get("body")}".`, bodyTypes);
  const fuel = enumParam(p, "fuel", fuels);
  if (fuel === null) return badRequest(`Unknown fuel "${p.get("fuel")}".`, fuels);
  const transmission = enumParam(p, "transmission", transmissions);
  if (transmission === null) return badRequest(`Unknown transmission "${p.get("transmission")}".`, transmissions);
  const yearMin = yearParam(p, "yearMin");
  if (yearMin === null) return badRequest(`yearMin must be a year between 1990 and 2100.`);
  const yearMax = yearParam(p, "yearMax");
  if (yearMax === null) return badRequest(`yearMax must be a year between 1990 and 2100.`);
  if (yearMin !== undefined && yearMax !== undefined && yearMin > yearMax) {
    return badRequest("yearMin must not be greater than yearMax.");
  }
  const sortRaw = p.get("sort") ?? "featured";
  if (!(SORTS as readonly string[]).includes(sortRaw)) return badRequest(`Unknown sort "${sortRaw}".`, SORTS);
  const sort = sortRaw as Sort;
  const q = (p.get("q") ?? "").slice(0, 80).trim().toLowerCase();

  const filtered = cars.filter((c) => {
    if (make && c.make !== make) return false;
    if (body && c.bodyType !== body) return false;
    if (fuel && c.fuel !== fuel) return false;
    if (transmission && c.transmission !== transmission) return false;
    if (yearMin !== undefined && c.year < yearMin) return false;
    if (yearMax !== undefined && c.year > yearMax) return false;
    if (q && !`${c.make} ${c.model} ${c.trim} ${c.year} ${c.bodyType}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case "price-asc": return a.samplePriceUgx - b.samplePriceUgx;
      case "price-desc": return b.samplePriceUgx - a.samplePriceUgx;
      case "year-desc": return b.year - a.year;
      case "mileage-asc": return a.mileageKm - b.mileageKm;
      default: return Number(b.featured ?? false) - Number(a.featured ?? false);
    }
  });

  return NextResponse.json(
    {
      ok: true,
      sample: true,
      notice: "Sample inventory — demo. Prices are sample UGX values, not quotes.",
      count: sorted.length,
      cars: sorted,
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
