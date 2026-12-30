"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import CarCard from "./CarCard";
import { bodyTypes, cars, fuels, makes, transmissions, years } from "@/lib/cars";

type Sort = "featured" | "price-asc" | "price-desc" | "year-desc" | "mileage-asc";

const inputCls =
  "w-full rounded-none border border-zinc-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40";
const labelCls = "mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-600";

export default function InventoryExplorer() {
  const params = useSearchParams();
  const [search, setSearch] = useState("");
  const initialMake = makes.find((m) => m.toLowerCase() === (params.get("make") ?? "").toLowerCase());
  const initialBody = bodyTypes.find((b) => b.toLowerCase() === (params.get("body") ?? "").toLowerCase());
  const [make, setMake] = useState(initialMake ?? "All");
  const [body, setBody] = useState(initialBody ?? "All");
  const [fuel, setFuel] = useState("All");
  const [transmission, setTransmission] = useState("All");
  const [yearMin, setYearMin] = useState("Any");
  const [yearMax, setYearMax] = useState("Any");
  const [sort, setSort] = useState<Sort>("featured");

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = cars.filter((c) => {
      if (make !== "All" && c.make !== make) return false;
      if (body !== "All" && c.bodyType !== body) return false;
      if (fuel !== "All" && c.fuel !== fuel) return false;
      if (transmission !== "All" && c.transmission !== transmission) return false;
      if (yearMin !== "Any" && c.year < Number(yearMin)) return false;
      if (yearMax !== "Any" && c.year > Number(yearMax)) return false;
      if (q && !`${c.make} ${c.model} ${c.trim} ${c.year} ${c.bodyType}`.toLowerCase().includes(q)) return false;
      return true;
    });
    switch (sort) {
      case "price-asc": return [...filtered].sort((a, b) => a.samplePriceUgx - b.samplePriceUgx);
      case "price-desc": return [...filtered].sort((a, b) => b.samplePriceUgx - a.samplePriceUgx);
      case "year-desc": return [...filtered].sort((a, b) => b.year - a.year);
      case "mileage-asc": return [...filtered].sort((a, b) => a.mileageKm - b.mileageKm);
      default: return [...filtered].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false));
    }
  }, [search, make, body, fuel, transmission, yearMin, yearMax, sort]);

  function reset() {
    setSearch(""); setMake("All"); setBody("All"); setFuel("All");
    setTransmission("All"); setYearMin("Any"); setYearMax("Any"); setSort("featured");
  }

  const select = (
    id: string, label: string, value: string, set: (v: string) => void, options: string[],
  ) => (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <select id={id} value={value} onChange={(e) => set(e.target.value)} className={inputCls}>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <div>
      <form
        className="rounded-none border border-zinc-200 bg-smoke p-5 sm:p-6"
        aria-label="Filter sample inventory"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="search" className={labelCls}>Search make or model</label>
            <input
              id="search" type="search" value={search} placeholder="e.g. Harrier, Prado, CX-5…"
              onChange={(e) => setSearch(e.target.value)} className={inputCls}
            />
          </div>
          {select("make", "Make", make, setMake, ["All", ...makes])}
          {select("body", "Body type", body, setBody, ["All", ...bodyTypes])}
          {select("fuel", "Fuel", fuel, setFuel, ["All", ...fuels])}
          {select("transmission", "Transmission", transmission, setTransmission, ["All", ...transmissions])}
          {select("yearMin", "Year from", yearMin, setYearMin, ["Any", ...[...years].reverse().map(String)])}
          {select("yearMax", "Year to", yearMax, setYearMax, ["Any", ...years.map(String)])}
          <div>
            <label htmlFor="sort" className={labelCls}>Sort by</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={inputCls}>
              <option value="featured">Featured first</option>
              <option value="price-asc">Sample price: low to high</option>
              <option value="price-desc">Sample price: high to low</option>
              <option value="year-desc">Year: newest first</option>
              <option value="mileage-asc">Mileage: lowest first</option>
            </select>
          </div>
          <div className="flex items-end">
            <button type="button" onClick={reset} className="w-full rounded-none border border-zinc-300 bg-white px-4 py-2.5 text-sm font-bold transition hover:border-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              Reset filters
            </button>
          </div>
        </div>
      </form>

      <p aria-live="polite" className="mt-6 text-sm font-semibold text-zinc-600">
        Showing {results.length} of {cars.length} sample cars — demo inventory, sample prices.
      </p>

      {results.length === 0 ? (
        <div className="mt-8 rounded-none border border-dashed border-zinc-300 p-10 text-center">
          <h2 className="text-xl font-bold">No sample cars match those filters</h2>
          <p className="mx-auto mt-2 max-w-md text-zinc-600">
            Try widening the year range — or send a booking enquiry and tell us
            the car you want sourced from Japan.
          </p>
          <button type="button" onClick={reset} className="mt-6 rounded-none bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((car) => <CarCard key={car.id} car={car} />)}
        </div>
      )}
    </div>
  );
}
