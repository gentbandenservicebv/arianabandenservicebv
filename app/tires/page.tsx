import type { Metadata } from "next";
import { Suspense } from "react";
import { TiresCatalogClient } from "@/components/TiresCatalogClient";

export const metadata: Metadata = {
  title: "Bandencatalogus — Nieuwe & 2dehands Banden",
  description:
    "Bekijk alle nieuwe A-merk banden en gekeurde 2dehands banden op breedte, hoogte, velgmaat, seizoen en EU-label. Snelle levering of montage in Ledegem.",
  alternates: { canonical: "/tires" },
};

export default function TiresPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-sm text-slate-500">
          Loading tires catalog...
        </div>
      }
    >
      <TiresCatalogClient />
    </Suspense>
  );
}
