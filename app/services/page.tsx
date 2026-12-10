"use client";

import React from "react";
import Link from "next/link";
import { COPY } from "@/lib/i18n";
import { useShop } from "@/components/ShopProvider";
import { CheckIcon, ShieldCheckIcon, TruckIcon, WrenchIcon } from "@/components/Icons";

export default function ServicesPage() {
  const { locale, settings } = useShop();
  const t = COPY[locale];

  const rimEntries = Object.entries(settings.mountingFeesByRim || {}).sort(
    ([a], [b]) => Number(a) - Number(b)
  );
  const rimFees = rimEntries.map(([, fee]) => fee);
  const minMountingFee =
    rimFees.length > 0 ? Math.min(...rimFees) : settings.mountingFeePerTire;

  const serviceCards = [
    {
      ...t.services.items[0],
      price:
        locale === "en"
          ? `From €${minMountingFee.toFixed(2)} / tire`
          : `Vanaf €${minMountingFee.toFixed(2)} / band`,
      href: "/tires",
    },
    {
      ...t.services.items[1],
      price:
        locale === "en"
          ? `€${settings.alignmentFee.toFixed(2)} / vehicle`
          : `€${settings.alignmentFee.toFixed(2)} / voertuig`,
      href: "/contact",
    },
    {
      ...t.services.items[2],
      price:
        locale === "en"
          ? `€${settings.seasonalSwapFee.toFixed(2)} / tire`
          : `€${settings.seasonalSwapFee.toFixed(2)} / band`,
      href: "/tires",
    },
    {
      ...t.services.items[3],
      price:
        locale === "en"
          ? `Free from ${settings.freeShippingMinTires} tires`
          : `Gratis vanaf ${settings.freeShippingMinTires} banden`,
      href: "/tires",
    },
  ];

  const inspectionSteps =
    locale === "en"
      ? [
          {
            step: "01",
            title: "Laser Tread Measurement",
            desc: "Every used tire is measured across inner, center, and outer grooves to 0.1 mm accuracy. We only sell tires with 5.5 mm+ even tread.",
          },
          {
            step: "02",
            title: "High-Pressure Leak Test",
            desc: "Tires are mounted on a test rim and pressurized to inspect for slow leaks, sidewall bulges, or hidden bead damage.",
          },
          {
            step: "03",
            title: "DOT & Compound Check",
            desc: "We verify the DOT production year and rubber elasticity so you never receive dried-out or aged tires.",
          },
        ]
      : [
          {
            step: "01",
            title: "Lasermeting Profieldiepte",
            desc: "Elke gebruikte band wordt op binnen-, midden- en buitengroeven tot 0,1 mm nauwkeurig gemeten. Alleen 5,5 mm+ gelijkmatig profiel.",
          },
          {
            step: "02",
            title: "Hogedruk Lektest",
            desc: "Banden worden op een testvelg onder druk gezet om te controleren op lekkage, bulten in de wang of hielschade.",
          },
          {
            step: "03",
            title: "DOT & Rubbercontrole",
            desc: "Wij controleren het DOT-productiejaar en de rubbersoepelheid zodat u nooit uitgedroogde banden ontvangt.",
          },
        ];

  return (
    <main className="flex-1 bg-slate-50">
      <section className="bg-[#0B1220] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
            {t.services.eyebrow}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {t.services.title}
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl">
            {t.services.subtitle}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {serviceCards.map((item, idx) => {
            const Icon =
              idx === 0
                ? WrenchIcon
                : idx === 1
                  ? ShieldCheckIcon
                  : idx === 2
                    ? CheckIcon
                    : TruckIcon;
            return (
              <div
                key={item.title}
                className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 text-[#0066FF] flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900">{item.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <span className="text-lg font-extrabold text-[#0066FF]">{item.price}</span>
                  <Link
                    href={item.href}
                    className="text-sm font-bold text-slate-800 hover:text-[#0066FF]"
                  >
                    {locale === "en" ? "Book appointment →" : "Afspraak maken →"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Montage Pricing by Rim Size */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF] mb-1">
                {locale === "en" ? "TRANSPARENT RATES" : "TRANSPARANTE TARIEVEN"}
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                {locale === "en"
                  ? "Mounting & Balancing Rates by Rim Size"
                  : "Montage & Balanceertarieven per Velgmaat"}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {locale === "en"
                  ? "Includes mounting, new rubber valve, digital wheel balancing, and old tire disposal. Click any rim size to browse matching tires."
                  : "Inclusief montage, nieuw ventiel, digitaal balanceren en afvoer van oude band. Klik op een velgmaat om bijpassende banden te bekijken."}
              </p>
            </div>
            <Link
              href="/tires"
              className="h-10 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center shrink-0 transition-colors"
            >
              {locale === "en" ? "Browse All Tires →" : "Bekijk Alle Banden →"}
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {rimEntries.map(([rim, fee]) => (
              <Link
                key={rim}
                href={`/tires?rim=${rim}`}
                className="group rounded-2xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-[#0066FF] p-4 transition-colors flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-900 group-hover:text-[#0066FF]">
                    R{rim}&quot;
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400 group-hover:text-[#0066FF]">
                    →
                  </span>
                </div>
                <div className="text-xl font-black text-[#0066FF]">
                  €{fee.toFixed(2)}
                </div>
                <div className="text-[11px] text-slate-500">
                  {locale === "en" ? "per tire (incl. VAT)" : "per band (incl. BTW)"}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Used Tire Inspection Process */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF] mb-1">
              {locale === "en" ? "QUALITY GUARANTEE" : "KWALITEITSGARANTIE"}
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {locale === "en"
                ? "How we inspect every used tire"
                : "Hoe wij elke gebruikte band keuren"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {inspectionSteps.map((s) => (
              <div key={s.step} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="font-mono text-sm font-extrabold text-[#0066FF]">{s.step}</div>
                <h3 className="font-bold text-base text-slate-900">{s.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Link
              href="/used-tires"
              className="inline-flex items-center h-11 px-6 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold transition-colors"
            >
              {locale === "en" ? "Browse inspected used tires →" : "Bekijk gekeurde gebruikte banden →"}
            </Link>
          </div>
        </div>

        {/* Workshop Info & Direct Booking */}
        <div className="bg-[#0B1220] text-white rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
              {settings.shopName}
            </div>
            <h2 className="text-2xl font-extrabold">
              {locale === "en"
                ? "Visit our mounting workshop"
                : "Bezoek onze montagewerkplaats"}
            </h2>
            <p className="text-sm text-slate-300">
              {settings.address} • {settings.openingHours}
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-300">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                className="hover:text-white font-semibold"
              >
                {settings.phone}
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="hover:text-white font-semibold"
              >
                {settings.email}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/tires"
              className="h-11 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold inline-flex items-center transition-colors"
            >
              {locale === "en" ? "Choose Tires & Book" : "Kies Banden & Boek"}
            </Link>
            <Link
              href="/contact"
              className="h-11 px-5 rounded-xl border border-slate-700 hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center transition-colors"
            >
              {locale === "en" ? "Contact Workshop" : "Contact Werkplaats"}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
