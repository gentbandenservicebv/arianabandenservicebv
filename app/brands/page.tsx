import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandsClient } from "@/components/BrandsClient";
import { BrandsPageSkeleton } from "@/components/Skeletons";

export const metadata: Metadata = {
  title: "Bandenmerken",
  description:
    "Ontdek alle A-merken, middenklasse en budget bandenmerken bij Ariana Bandenservice.",
  alternates: { canonical: "/brands" },
};

export default function BrandsPage() {
  return (
    <Suspense fallback={<BrandsPageSkeleton />}>
      <BrandsClient />
    </Suspense>
  );
}
