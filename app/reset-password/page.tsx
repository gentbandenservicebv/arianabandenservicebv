import { Suspense } from "react";
import { ResetPasswordClient } from "@/components/ResetPasswordClient";

export default function ResetPasswordPage() {
  return (
    <main className="flex-1 bg-slate-50 py-12 px-4 sm:px-6 flex items-center justify-center">
      <Suspense
        fallback={
          <div className="text-sm text-slate-500">Loading...</div>
        }
      >
        <ResetPasswordClient />
      </Suspense>
    </main>
  );
}
