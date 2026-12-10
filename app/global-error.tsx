"use client";

import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="nl">
      <body className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-red-600">
            ARIANA BANDENSERVICE
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Er ging iets mis
          </h1>
          <p className="text-sm text-slate-600">
            De pagina kon niet worden geladen. Klik hieronder om opnieuw te proberen.
          </p>
          <button
            type="button"
            onClick={reset}
            className="h-11 px-6 rounded-xl bg-[#0066FF] text-white text-sm font-bold cursor-pointer"
          >
            Opnieuw proberen
          </button>
        </div>
      </body>
    </html>
  );
}
