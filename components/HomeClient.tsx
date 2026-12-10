"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { COPY } from "@/lib/i18n";
import { useShop } from "./ShopProvider";
import { TireFinder, type TireFilterState } from "./TireFinder";
import { TireCard } from "./TireCard";
import {
  CheckIcon,
  SeasonIcon,
  ShieldCheckIcon,
  TruckIcon,
  WrenchIcon,
} from "./Icons";

const INITIAL_FINDER: TireFilterState = {
  width: "all",
  aspectRatio: "all",
  rimDiameter: "all",
  season: "all",
  condition: "all",
};

export function HomeClient() {
  const { locale, settings, brands, tires, addToCart } = useShop();
  const featuredBrands = useMemo(() => {
    const featured = brands.filter((b) => b.featured);
    return featured.length > 0 ? featured : brands;
  }, [brands]);
  const t = COPY[locale];
  const router = useRouter();
  const [finder, setFinder] = useState<TireFilterState>(INITIAL_FINDER);

  const matchCount = useMemo(() => {
    return tires.filter((tire) => {
      if (finder.width !== "all" && tire.width !== finder.width) return false;
      if (finder.aspectRatio !== "all" && tire.aspectRatio !== finder.aspectRatio)
        return false;
      if (finder.rimDiameter !== "all" && tire.rimDiameter !== finder.rimDiameter)
        return false;
      if (finder.season !== "all" && tire.season !== finder.season) return false;
      if (finder.condition !== "all" && tire.condition !== finder.condition)
        return false;
      return true;
    }).length;
  }, [tires, finder]);

  const handleSearchNavigate = () => {
    const params = new URLSearchParams();
    if (finder.width !== "all") params.set("width", String(finder.width));
    if (finder.aspectRatio !== "all") params.set("ratio", String(finder.aspectRatio));
    if (finder.rimDiameter !== "all") params.set("rim", String(finder.rimDiameter));
    if (finder.season !== "all") params.set("season", finder.season);
    if (finder.condition !== "all") params.set("condition", finder.condition);
    const qs = params.toString();
    router.push(qs ? `/tires?${qs}` : "/tires");
  };

  const summerCount = tires.filter((item) => item.season === "summer").length;
  const winterCount = tires.filter((item) => item.season === "winter").length;
  const allSeasonCount = tires.filter((item) => item.season === "all-season").length;
  const usedCount = tires.filter((item) => item.condition === "used").length;

  const featuredTires = [
    tires[0],
    tires[1],
    tires[2],
    tires[7],
    tires[8],
    tires[12],
  ].filter(Boolean);

  const howItWorks =
    locale === "en"
      ? [
          {
            step: "01",
            title: "Find Your Exact Tire Size",
            desc: "Enter your width, height, and rim size (e.g. 205/55 R16) to compare new A-brand and inspected used tires.",
          },
          {
            step: "02",
            title: "Pay Online or Book Mounting",
            desc: "Check out securely with Stripe (Card, Bancontact, iDEAL) or reserve a workshop mounting slot in 4 quick steps.",
          },
          {
            step: "03",
            title: "Same-Day Dispatch or Ledegem Fitting",
            desc: "Free delivery from 2 tires across Belgium & NL, or visit Provinciebaan 192, Ledegem for mounting & balancing.",
          },
        ]
      : [
          {
            step: "01",
            title: "Vind Uw Juiste Bandenmaat",
            desc: "Vul breedte, hoogte en velgmaat in (bijv. 205/55 R16) om nieuwe A-merk en gekeurde gebruikte banden te vergelijken.",
          },
          {
            step: "02",
            title: "Betaal Online of Boek Montage",
            desc: "Reken veilig af via Stripe (Kaart, Bancontact, iDEAL) of reserveer direct een werkplaatsafspraak.",
          },
          {
            step: "03",
            title: "Snelle Levering of Montage in Ledegem",
            desc: "Gratis verzending vanaf 2 banden, of kom langs op Provinciebaan 192, Ledegem voor directe montage.",
          },
        ];

  return (
    <>
      {/* Hero + Bandenleader-style Tire Size Finder */}
      <section className="relative bg-[#0B1220] text-white pt-10 pb-14 sm:pt-14 sm:pb-16 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, rgba(0, 102, 255, 0.35), transparent 50%), radial-gradient(circle at 80% 10%, rgba(14, 165, 233, 0.2), transparent 45%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold tracking-wider uppercase text-sky-300">
              {t.hero.eyebrow} • LEDEGEM
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
              {t.hero.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-xs sm:text-sm text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <CheckIcon className="w-4 h-4 text-emerald-400" />
                {t.hero.trust1}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckIcon className="w-4 h-4 text-emerald-400" />
                {t.hero.trust2}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckIcon className="w-4 h-4 text-emerald-400" />
                {t.hero.trust3}
              </span>
            </div>
          </div>

          <TireFinder
            locale={locale}
            filters={finder}
            onChange={setFinder}
            onSearchScroll={handleSearchNavigate}
            onReset={() => setFinder(INITIAL_FINDER)}
            matchCount={matchCount}
          />
        </div>
      </section>

      {/* Quick Category Tiles */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Link
            href="/tires?season=summer"
            className="bg-white rounded-2xl border border-slate-200 hover:border-[#0066FF] p-4 shadow-sm flex items-center justify-between gap-3 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                <SeasonIcon season="summer" className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-slate-900">{t.seasons.summer}</div>
                <div className="text-xs text-slate-500">{summerCount} tires</div>
              </div>
            </div>
            <span className="text-slate-400 text-sm">→</span>
          </Link>

          <Link
            href="/tires?season=winter"
            className="bg-white rounded-2xl border border-slate-200 hover:border-[#0066FF] p-4 shadow-sm flex items-center justify-between gap-3 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center">
                <SeasonIcon season="winter" className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-slate-900">{t.seasons.winter}</div>
                <div className="text-xs text-slate-500">{winterCount} tires</div>
              </div>
            </div>
            <span className="text-slate-400 text-sm">→</span>
          </Link>

          <Link
            href="/tires?season=all-season"
            className="bg-white rounded-2xl border border-slate-200 hover:border-[#0066FF] p-4 shadow-sm flex items-center justify-between gap-3 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <SeasonIcon season="all-season" className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-slate-900">
                  {t.seasons["all-season"]}
                </div>
                <div className="text-xs text-slate-500">{allSeasonCount} tires</div>
              </div>
            </div>
            <span className="text-slate-400 text-sm">→</span>
          </Link>

          <Link
            href="/used-tires"
            className="bg-amber-50 rounded-2xl border border-amber-200 hover:border-amber-400 p-4 shadow-sm flex items-center justify-between gap-3 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <ShieldCheckIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-slate-900">{t.nav.usedTires}</div>
                <div className="text-xs text-amber-800 font-semibold">
                  {usedCount} inspected
                </div>
              </div>
            </div>
            <span className="text-amber-700 text-sm">→</span>
          </Link>
        </div>
      </section>

      {/* Trusted Brands Strip */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-10">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {locale === "en" ? "Top Brands:" : "Topmerken:"}
            </span>
            <Link
              href="/brands"
              className="lg:hidden text-xs font-bold text-[#0066FF] hover:underline shrink-0"
            >
              {locale === "en" ? "All brands →" : "Alle merken →"}
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap items-center gap-2 sm:gap-2.5 flex-1">
            {featuredBrands.map((brand) => (
              <Link
                key={brand.id}
                href={`/tires?brand=${encodeURIComponent(brand.name)}`}
                className="inline-flex items-center justify-center md:justify-start gap-2 px-3 py-2 md:py-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 hover:text-[#0066FF] text-xs font-bold text-slate-700 border border-slate-100 transition-colors"
              >
                {brand.logoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="h-4 w-auto max-w-12 object-contain shrink-0"
                  />
                )}
                <span className="truncate">{brand.name}</span>
              </Link>
            ))}
          </div>
          <Link
            href="/brands"
            className="hidden lg:inline-block text-xs font-bold text-[#0066FF] hover:underline shrink-0"
          >
            {locale === "en" ? "All brands →" : "Alle merken →"}
          </Link>
        </div>
      </section>

      {/* Featured New & Used Tires */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF] mb-1">
              {locale === "en" ? "FEATURED SELECTION" : "UITGELICHTE SELECTIE"}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {locale === "en"
                ? "Popular New & Inspected Used Tires"
                : "Populaire Nieuwe & Gekeurde Gebruikte Banden"}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/used-tires"
              className="px-4 h-10 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs sm:text-sm font-bold inline-flex items-center hover:bg-amber-100 transition-colors"
            >
              {t.nav.usedTires}
            </Link>
            <Link
              href="/tires"
              className="px-5 h-10 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold inline-flex items-center transition-colors"
            >
              {locale === "en"
                ? `View all ${tires.length} tires →`
                : `Bekijk alle ${tires.length} banden →`}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredTires.map((tire) => (
            <TireCard
              key={tire.id}
              tire={tire}
              locale={locale}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-slate-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-1">
              {locale === "en" ? "SIMPLE PROCESS" : "ZO WERKT HET"}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {locale === "en"
                ? "From tire search to road-ready in 3 steps"
                : "Van bandenzoeker tot rijklaar in 3 stappen"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {howItWorks.map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-2.5"
              >
                <div className="font-mono text-sm font-extrabold text-sky-400">
                  {item.step}
                </div>
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workshop & Mounting Services + Ledegem Location */}
      <section className="bg-white border-t border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF] mb-2">
                {t.services.eyebrow}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                {t.services.title}
              </h2>
              <p className="mt-2 text-slate-600">{t.services.subtitle}</p>
            </div>
            <Link
              href="/services"
              className="text-sm font-bold text-[#0066FF] hover:underline shrink-0"
            >
              {locale === "en" ? "All workshop services →" : "Alle werkplaatsdiensten →"}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.services.items.map((item, idx) => {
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
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-[#0066FF] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-base text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                  <div className="text-sm font-extrabold text-[#0066FF]">{item.price}</div>
                </div>
              );
            })}
          </div>

          {/* Ledegem Workshop Banner */}
          <div className="rounded-3xl bg-blue-50/80 border border-blue-200 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
                {settings.shopName.toUpperCase()}
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">
                {settings.address}
              </h3>
              <p className="text-sm text-slate-600">
                Tel:{" "}
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="font-bold text-slate-900 hover:underline"
                >
                  {settings.phone}
                </a>{" "}
                • {settings.openingHours}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/tires"
                className="h-11 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold inline-flex items-center"
              >
                {locale === "en" ? "Find Tires & Book" : "Zoek Banden & Boek"}
              </Link>
              <Link
                href="/contact"
                className="h-11 px-5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold inline-flex items-center"
              >
                {locale === "en" ? "Contact Workshop" : "Contact Werkplaats"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
