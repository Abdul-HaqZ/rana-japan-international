import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Footer, Header } from "@/components/Chrome";
import SiteLoader from "@/components/SiteLoader";
import { site } from "@/lib/site";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A0A0C",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Rana Japan International — Japanese Cars Imported for Uganda",
    template: "%s | Rana Japan International",
  },
  description:
    "Prototype: browse sample Japanese car imports for Uganda — Toyota, Nissan, Honda, Subaru, Mitsubishi and Mazda — and send a booking enquiry. Sample inventory, demo only.",
  keywords: ["Japanese cars Uganda", "car import Uganda", "used cars Japan", "Toyota Harrier Uganda", "Rana Japan International"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "Rana Japan International — Japanese Cars for Uganda",
    description: "Sample inventory demo: Japanese imports, transparent process, booking enquiry in minutes.",
    url: "/",
    locale: "en_UG",
    // Image comes from app/opengraph-image.tsx (generated, labelled sample).
  },
  twitter: {
    card: "summary_large_image",
    title: "Rana Japan International — Japanese Cars for Uganda",
    description: "Japanese cars imported for Uganda — sample inventory demo.",
    // Image comes from app/twitter-image.tsx.
  },
  // Blocked from search until the owner confirms real details/stock and
  // NEXT_PUBLIC_SITE_INDEXABLE=true is set (see lib/site.ts).
  robots: site.indexable
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true },
  icons: { icon: "/favicon.svg" },
};

/**
 * AutoDealer structured data. Deliberately NO address/telephone/openingHours:
 * those facts don't exist yet and must not be fabricated.
 * TODO(owner): add address, telephone, geo, openingHours, sameAs once confirmed.
 */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AutoDealer",
  name: site.name,
  description: "Japanese used-car import business serving buyers in Uganda. Prototype site — inventory shown is sample data.",
  url: site.url,
  areaServed: { "@type": "Country", name: "Uganda" },
  currenciesAccepted: "UGX",
  // TODO: telephone, address, openingHours, sameAs — add only when confirmed.
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-none focus:bg-brand focus:px-4 focus:py-2 focus:font-bold focus:text-white">
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SiteLoader />
        <noscript><style>{`.site-loader{display:none!important}`}</style></noscript>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
