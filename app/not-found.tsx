"use client";

import React from "react";
import Link from "next/link";
import { useShop } from "@/components/ShopProvider";
import { TireGraphic } from "@/components/Icons";

export default function NotFoundPage() {
  const { locale } = useShop();

  return (
    <main className="flex-1 bg-slate-50 py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-10 text-center space-y-5">
        <TireGraphic className="w-20 h-20 mx-auto" />
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#0066FF]">
          404 • {locale === "en" ? "PAGE NOT FOUND" : "PAGINA NIET GEVONDEN"}
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {locale === "en"
            ? "We couldn't find that page"
            : "Deze pagina bestaat niet"}
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          {locale === "en"
            ? "The tire or page you are looking for may have been sold, moved, or removed."
            : "De band of pagina die u zoekt is mogelijk verkocht, verplaatst of verwijderd."}
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="h-11 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold inline-flex items-center"
          >
            {locale === "en" ? "Back to Home" : "Naar Home"}
          </Link>
          <Link
            href="/tires"
            className="h-11 px-5 rounded-xl border border-slate-300 text-slate-800 hover:bg-slate-50 text-sm font-bold inline-flex items-center"
          >
            {locale === "en" ? "Browse Tires" : "Bekijk Banden"}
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
