import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutFailedClient } from "@/components/CheckoutFailedClient";
import { CardPageSkeleton } from "@/components/Skeletons";

export const metadata: Metadata = {
  title: "Betaling mislukt of geannuleerd",
  robots: { index: false, follow: false },
};

export default function CheckoutFailedPage() {
  return (
    <main className="flex-1 bg-slate-50 px-4">
      <Suspense fallback={<CardPageSkeleton />}>
        <CheckoutFailedClient />
      </Suspense>
    </main>
  );
}
