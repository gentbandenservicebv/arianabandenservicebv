import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ShopProvider } from "@/components/ShopProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { DEFAULT_SITE_SETTINGS } from "@/lib/settings";
import { buildLocalBusinessJsonLd, getSiteUrl } from "@/lib/seo";
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ariana Bandenservice | Nieuwe & Gekeurde 2dehands Banden Online",
    template: "%s | Ariana Bandenservice",
  },
  description:
    "Bestel nieuwe A-merk banden en lasergekeurde 2dehands banden bij Ariana Bandenservice in Ledegem. Zoek op bandenmaat, vergelijk EU-labels en boek direct montage of snelle levering.",
  keywords: [
    "banden",
    "nieuwe banden",
    "gebruikte banden",
    "2dehands banden",
    "banden montage",
    "bandenservice Ledegem",
    "Ariana Bandenservice",
    "Michelin",
    "Continental",
    "zomerbanden",
    "winterbanden",
    "all-season banden",
  ],
  openGraph: {
    type: "website",
    locale: "nl_BE",
    siteName: "Ariana Bandenservice",
    title: "Ariana Bandenservice | Nieuwe & Gekeurde 2dehands Banden Online",
    description:
      "Bestel nieuwe A-merk banden en lasergekeurde 2dehands banden. Vergelijk EU-labels, boek werkplaatsmontage of kies voor snelle thuislevering.",
    images: [{ url: "/logo.png", width: 512, height: 150, alt: "Ariana Bandenservice" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ariana Bandenservice | Nieuwe & Gekeurde 2dehands Banden Online",
    description:
      "Bestel nieuwe A-merk banden en gekeurde 2dehands banden met optionele werkplaatsmontage in Ledegem.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const localBusinessJsonLd = buildLocalBusinessJsonLd(DEFAULT_SITE_SETTINGS);

  return (
    <html
      lang="nl"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd),
          }}
        />
        <ShopProvider>
          <Analytics />
          <SpeedInsights />
          <Suspense fallback={<div className="h-24 bg-white border-b border-slate-200" />}>
            <SiteHeader />
          </Suspense>
          <div className="flex-1 flex flex-col">{children}</div>
          <SiteFooter />
        </ShopProvider>
      </body>
    </html>
  );
}
