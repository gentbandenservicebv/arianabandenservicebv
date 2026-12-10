"use client";

import React from "react";
import Link from "next/link";
import { useShop } from "./ShopProvider";

export interface LegalSection {
  headingEn: string;
  headingNl: string;
  bodyEn: string[];
  bodyNl: string[];
}

interface LegalPageShellProps {
  eyebrowEn: string;
  eyebrowNl: string;
  titleEn: string;
  titleNl: string;
  updatedEn: string;
  updatedNl: string;
  sections: LegalSection[];
}

export function LegalPageShell({
  eyebrowEn,
  eyebrowNl,
  titleEn,
  titleNl,
  updatedEn,
  updatedNl,
  sections,
}: LegalPageShellProps) {
  const { locale, settings } = useShop();

  const replaceVars = (text: string) =>
    text
      .replace(/\{shopName\}/g, settings.shopName)
      .replace(/\{address\}/g, settings.address)
      .replace(/\{phone\}/g, settings.phone)
      .replace(/\{email\}/g, settings.email)
      .replace(/\{singleShipping\}/g, `€${settings.singleTireShipping.toFixed(2)}`)
      .replace(/\{freeMinTires\}/g, String(settings.freeShippingMinTires));

  return (
    <main className="flex-1 bg-slate-50">
      <section className="bg-[#0B1220] text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
            {locale === "en" ? eyebrowEn : eyebrowNl}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {locale === "en" ? titleEn : titleNl}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {locale === "en" ? updatedEn : updatedNl} • {settings.shopName}
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-8">
          {sections.map((section, idx) => (
            <div key={idx} className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {locale === "en" ? section.headingEn : section.headingNl}
              </h2>
              <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
                {(locale === "en" ? section.bodyEn : section.bodyNl).map(
                  (para, pIdx) => (
                    <p key={pIdx}>{replaceVars(para)}</p>
                  )
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Legal Quick Navigation */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
          <div className="flex flex-wrap gap-4 text-slate-600">
            <Link href="/privacy" className="hover:text-[#0066FF]">
              {locale === "en" ? "Privacy Policy" : "Privacybeleid"}
            </Link>
            <Link href="/terms" className="hover:text-[#0066FF]">
              {locale === "en" ? "Terms & Conditions" : "Algemene Voorwaarden"}
            </Link>
            <Link href="/cookies" className="hover:text-[#0066FF]">
              {locale === "en" ? "Cookie Policy" : "Cookiebeleid"}
            </Link>
            <Link href="/shipping-returns" className="hover:text-[#0066FF]">
              {locale === "en"
                ? "Shipping, Returns & Warranty"
                : "Verzending, Retour & Garantie"}
            </Link>
          </div>
          <Link href="/contact" className="text-[#0066FF] hover:underline">
            {locale === "en" ? "Contact Workshop →" : "Contact Werkplaats →"}
          </Link>
        </div>
      </section>
    </main>
  );
}
