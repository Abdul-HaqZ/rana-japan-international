import type { Metadata } from "next";
import { Suspense } from "react";
import InventoryExplorer from "@/components/InventoryExplorer";
import { SAMPLE_LABEL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sample Inventory — Demo",
  description:
    "Filter 12 sample Japanese import cars for Uganda by make, year, body type, fuel and transmission. Sample inventory with sample UGX prices — demo only.",
  alternates: { canonical: "/inventory" },
  openGraph: {
    type: "website",
    url: "/inventory",
    images: ["/opengraph-image"],
    title: "Sample Inventory — Rana Japan International",
    description: "Demo listings: Toyota, Nissan, Honda, Subaru, Mitsubishi, Mazda. Sample prices in UGX.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sample Inventory — Rana Japan International",
    description: "Demo listings with sample UGX prices — not real stock.",
    images: ["/twitter-image"],
  },
};

export default function InventoryPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-dark">
        {SAMPLE_LABEL}
      </p>
      <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Car inventory</h1>
      <p className="mt-4 max-w-2xl text-lg text-zinc-600">
        Twelve illustrative listings showing how real stock will look — filter
        by make, year, body type, fuel and transmission. Every price is a
        sample in UGX, not a quote.
      </p>
      <div className="mt-10">
        <Suspense fallback={<p className="text-zinc-600">Loading sample inventory…</p>}>
          <InventoryExplorer />
        </Suspense>
      </div>
    </section>
  );
}
