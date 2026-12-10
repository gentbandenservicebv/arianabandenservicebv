"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useShop } from "./ShopProvider";

export function CheckoutFailedClient() {
  const { locale } = useShop();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <div className="max-w-lg mx-auto my-14 bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center space-y-5 shadow-sm">
      <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 mx-auto flex items-center justify-center text-2xl font-extrabold">
        ✕
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
        {locale === "en"
          ? "Payment Cancelled or Failed"
          : "Betaling geannuleerd of mislukt"}
      </h1>

      <p className="text-sm text-slate-600 leading-relaxed">
        {locale === "en"
          ? "Your payment was not completed and no amount was charged. Your cart items are still saved so you can try again."
          : "Uw betaling is niet voltooid en er is geen bedrag afgeschreven. Uw winkelwagen is bewaard zodat u het opnieuw kunt proberen."}
      </p>

      {orderId && (
        <div className="text-xs font-mono text-slate-500 bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 inline-block">
          {locale === "en" ? "Reference:" : "Referentie:"} {orderId}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href="/checkout"
          className="h-11 px-6 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold inline-flex items-center"
        >
          {locale === "en" ? "Retry Checkout" : "Opnieuw afrekenen"}
        </Link>
        <Link
          href="/tires"
          className="h-11 px-6 rounded-xl border border-slate-300 text-slate-800 text-sm font-bold inline-flex items-center hover:bg-slate-50"
        >
          {locale === "en" ? "Back to Tires" : "Terug naar banden"}
        </Link>
        <Link
          href="/contact"
          className="h-11 px-5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold inline-flex items-center hover:bg-slate-50"
        >
          {locale === "en" ? "Need Help?" : "Hulp nodig?"}
        </Link>
      </div>
    </div>
  );
}
