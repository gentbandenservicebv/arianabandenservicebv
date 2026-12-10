import { Suspense } from "react";
import { CheckoutSuccessClient } from "@/components/CheckoutSuccessClient";

export default function CheckoutSuccessPage() {
  return (
    <main className="flex-1 bg-slate-50">
      <Suspense
        fallback={
          <div className="max-w-lg mx-auto py-16 px-4 text-center text-sm text-slate-500">
            Verifying payment...
          </div>
        }
      >
        <CheckoutSuccessClient />
      </Suspense>
    </main>
  );
}
