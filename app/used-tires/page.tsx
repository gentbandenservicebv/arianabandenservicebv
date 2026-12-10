import type { Metadata } from "next";
import { Suspense } from "react";
import { TiresCatalogClient } from "@/components/TiresCatalogClient";

export const metadata: Metadata = {
  title: "2dehands Banden | Gekeurde A-Merk Occasie Banden",
  description:
    "Koop onder druk geteste en lasergemeten 2dehands A-merk banden (Michelin, Continental, Pirelli, Bridgestone) met 5,5mm–7,2mm profiel. Bespaar tot 60% met optionele montage.",
  keywords: [
    "2dehands banden",
    "gebruikte banden",
    "occasie banden",
    "gekeurde gebruikte banden",
    "Ariana Bandenservice",
  ],
  alternates: { canonical: "/used-tires" },
};

export default function UsedTiresPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-sm text-slate-500">
          Loading inspected used tires...
        </div>
      }
    >
      <TiresCatalogClient mode="used" />
    </Suspense>
  );
}
