import { Suspense } from "react";
import { CheckoutClient } from "@/components/CheckoutClient";

export default function CheckoutPage() {
  return (
    <main className="flex-1 bg-slate-50">
      <Suspense
        fallback={
          <div className="max-w-6xl mx-auto py-16 px-4 text-center text-sm text-slate-500">
            Loading checkout...
          </div>
        }
      >
        <CheckoutClient />
      </Suspense>
    </main>
  );
}
