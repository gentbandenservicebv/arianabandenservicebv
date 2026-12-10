"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useShop } from "@/components/ShopProvider";
import type { BrandTier } from "@/lib/brands";

export function BrandsClient() {
  const { locale, brands, tires } = useShop();
  const [tierFilter, setTierFilter] = useState<"all" | BrandTier>("all");
  const [search, setSearch] = useState("");

  const tireCountsByBrand = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of tires) {
      const key = t.brand.toLowerCase();
      map.set(key, (map.get(key) || 0) + 1);
    }
    return map;
  }, [tires]);

  const filteredBrands = useMemo(() => {
    return brands.filter((b) => {
      if (tierFilter !== "all" && b.tier !== tierFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          b.name.toLowerCase().includes(q) ||
          (b.country || "").toLowerCase().includes(q) ||
          (b.description || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [brands, tierFilter, search]);

  const tierLabel = (tier: BrandTier) => {
    if (tier === "premium") return locale === "en" ? "Premium" : "A-Merk";
    if (tier === "midrange") return locale === "en" ? "Mid-range" : "Middenklasse";
    return locale === "en" ? "Budget" : "Budget";
  };

  return (
    <main className="flex-1 bg-slate-50">
      {/* Header Banner */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF] mb-2">
            {locale === "en" ? "AUTHORIZED TIRE BRANDS" : "ERKENDE BANDENMERKEN"}
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                {locale === "en"
                  ? "Browse Tires by Brand"
                  : "Banden Zoeken per Merk"}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                {locale === "en"
                  ? "Compare leading A-brands, mid-range performers, and reliable budget manufacturers. Select any brand to view available new and inspected used tires."
                  : "Vergelijk toonaangevende A-merken, sterke middenklassers en betrouwbare budgetmerken. Kies een merk om direct alle nieuwe en gekeurde gebruikte banden te bekijken."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="search"
                placeholder={
                  locale === "en" ? "Search brand or country..." : "Zoek merk of land..."
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-64 h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
              />
            </div>
          </div>

          {/* Tier Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 mt-6">
            {(["all", "premium", "midrange", "budget"] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`h-9 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  tierFilter === tier
                    ? "bg-[#0066FF] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tier === "all"
                  ? locale === "en"
                    ? `All Brands (${brands.length})`
                    : `Alle Merken (${brands.length})`
                  : tierLabel(tier)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Brands Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {filteredBrands.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {locale === "en"
                ? "No brands match your search."
                : "Geen merken gevonden voor uw zoekopdracht."}
            </p>
            <button
              type="button"
              onClick={() => {
                setTierFilter("all");
                setSearch("");
              }}
              className="mt-4 h-10 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
            >
              {locale === "en" ? "Reset filters" : "Filters wissen"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredBrands.map((brand) => {
              const count =
                tireCountsByBrand.get(brand.name.toLowerCase()) ??
                brand.tireCount ??
                0;

              return (
                <Link
                  key={brand.id}
                  href={`/tires?brand=${encodeURIComponent(brand.name)}`}
                  className="group bg-white rounded-2xl border border-slate-200 hover:border-[#0066FF] shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    {/* Logo Box */}
                    <div className="h-24 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-4 overflow-hidden">
                      {brand.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={brand.logoUrl}
                          alt={`${brand.name} logo`}
                          className="max-h-14 max-w-full object-contain group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <span className="text-xl font-black tracking-tight text-slate-800 group-hover:text-[#0066FF] transition-colors">
                          {brand.name.toUpperCase()}
                        </span>
                      )}
                    </div>

                    {/* Title & Meta */}
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg font-extrabold text-slate-900 group-hover:text-[#0066FF] transition-colors">
                          {brand.name}
                        </h2>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                            brand.tier === "premium"
                              ? "bg-blue-50 text-[#0066FF]"
                              : brand.tier === "midrange"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {tierLabel(brand.tier)}
                        </span>
                      </div>

                      {brand.country && (
                        <div className="text-xs font-medium text-slate-500 mt-0.5">
                          {brand.country}
                        </div>
                      )}

                      {brand.description && (
                        <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
                          {brand.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Footer CTA */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-500">
                      {count}{" "}
                      {locale === "en"
                        ? count === 1
                          ? "tire in catalog"
                          : "tires in catalog"
                        : count === 1
                        ? "band beschikbaar"
                        : "banden beschikbaar"}
                    </span>
                    <span className="text-[#0066FF] group-hover:translate-x-0.5 transition-transform">
                      {locale === "en" ? "View tires →" : "Bekijk banden →"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
