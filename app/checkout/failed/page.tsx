import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutFailedClient } from "@/components/CheckoutFailedClient";

export const metadata: Metadata = {
  title: "Betaling mislukt of geannuleerd",
  robots: { index: false, follow: false },
};

export default function CheckoutFailedPage() {
  return (
    <main className="flex-1 bg-slate-50 px-4">
      <Suspense
        fallback={
          <div className="max-w-lg mx-auto py-16 text-center text-sm text-slate-500">
            Loading...
          </div>
        }
      >
        <CheckoutFailedClient />
      </Suspense>
    </main>
  );
}
