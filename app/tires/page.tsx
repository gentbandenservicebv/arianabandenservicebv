import type { Metadata } from "next";
import { Suspense } from "react";
import { TiresCatalogClient } from "@/components/TiresCatalogClient";
import { CatalogPageSkeleton } from "@/components/Skeletons";

export const metadata: Metadata = {
  title: "Bandencatalogus — Nieuwe & 2dehands Banden",
  description:
    "Bekijk alle nieuwe A-merk banden en gekeurde 2dehands banden op breedte, hoogte, velgmaat, seizoen en EU-label. Snelle levering of montage in Ledegem.",
  alternates: { canonical: "/tires" },
};

export default function TiresPage() {
  return (
    <Suspense fallback={<CatalogPageSkeleton />}>
      <TiresCatalogClient />
    </Suspense>
  );
}
