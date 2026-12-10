import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandsClient } from "@/components/BrandsClient";

export const metadata: Metadata = {
  title: "Bandenmerken",
  description:
    "Ontdek alle A-merken, middenklasse en budget bandenmerken bij Ariana Bandenservice.",
  alternates: { canonical: "/brands" },
};

export default function BrandsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-sm text-slate-500">
          Loading brands...
        </div>
      }
    >
      <BrandsClient />
    </Suspense>
  );
}
