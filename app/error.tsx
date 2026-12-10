"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useShop } from "@/components/ShopProvider";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { locale } = useShop();

  useEffect(() => {
    console.error("Application error boundary:", error);
  }, [error]);

  return (
    <main className="flex-1 bg-slate-50 py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-10 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 mx-auto flex items-center justify-center text-2xl font-extrabold">
          !
        </div>
        <div className="text-xs font-extrabold uppercase tracking-wider text-red-600">
          {locale === "en" ? "SOMETHING WENT WRONG" : "ER GING IETS MIS"}
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {locale === "en"
            ? "Unexpected Error"
            : "Onverwachte Fout Opgetreden"}
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          {locale === "en"
            ? "We encountered an unexpected problem loading this page. Please try again or return to the homepage."
            : "Er is een onverwacht probleem opgetreden bij het laden van deze pagina. Probeer het opnieuw of ga terug naar home."}
        </p>
        {error.digest && (
          <div className="text-xs font-mono text-slate-400">
            Ref: {error.digest}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="h-11 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold cursor-pointer"
          >
            {locale === "en" ? "Try Again" : "Opnieuw Proberen"}
          </button>
          <Link
            href="/"
            className="h-11 px-5 rounded-xl border border-slate-300 text-slate-800 hover:bg-slate-50 text-sm font-bold inline-flex items-center"
          >
            Home
          </Link>
          <Link
            href="/contact"
            className="h-11 px-5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-semibold inline-flex items-center"
          >
            Contact
          </Link>
        </div>
      </div>
    </main>
  );
}
