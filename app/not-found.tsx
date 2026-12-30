import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page is not here. Browse the sample inventory instead — demo only.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-brand">404</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight">That page took a wrong turn</h1>
      <p className="mt-4 text-zinc-600">The car or page you are looking for is not here. Browse the sample inventory instead.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/inventory" className="inline-block rounded-none bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2">
          View sample inventory — demo
        </Link>
        <Link href="/" className="inline-block rounded-none border border-zinc-300 px-6 py-3 font-bold hover:border-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
          Back to home
        </Link>
      </div>
    </section>
  );
}
