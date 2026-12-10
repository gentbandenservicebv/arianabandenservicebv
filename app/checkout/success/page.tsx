import { Suspense } from "react";
import { CheckoutSuccessClient } from "@/components/CheckoutSuccessClient";
import { CardPageSkeleton } from "@/components/Skeletons";

export default function CheckoutSuccessPage() {
  return (
    <main className="flex-1 bg-slate-50">
      <Suspense fallback={<CardPageSkeleton />}>
        <CheckoutSuccessClient />
      </Suspense>
    </main>
  );
}
