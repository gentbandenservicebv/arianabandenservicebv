"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  TIRE_BRANDS,
  formatTireSize,
  type EuGrade,
  type Tire,
  type TireCondition,
  type VehicleType,
} from "@/lib/tires";
import { COPY } from "@/lib/i18n";
import { useShop } from "./ShopProvider";
import { TireFinder, type TireFilterState } from "./TireFinder";
import { TireCard } from "./TireCard";
import { FilterIcon } from "./Icons";

type SortOption = "recommended" | "price-asc" | "price-desc" | "tread-desc";

const GRADE_RANK: Record<EuGrade, number> = { A: 5, B: 4, C: 3, D: 2, E: 1 };

function parsePositiveInt(val: string | null): number | "all" {
  if (!val) return "all";
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? num : "all";
}

function parseFinderFromParams(
  searchParams: ReturnType<typeof useSearchParams>,
  mode: "all" | "used"
): TireFilterState {
  const seasonParam = searchParams.get("season");
  const condParam = searchParams.get("condition");
  return {
    width: parsePositiveInt(searchParams.get("width")),
    aspectRatio: parsePositiveInt(searchParams.get("ratio")),
    rimDiameter: parsePositiveInt(searchParams.get("rim")),
    season:
      seasonParam === "summer" ||
        seasonParam === "winter" ||
        seasonParam === "all-season"
        ? seasonParam
        : "all",
    condition:
      mode === "used"
        ? "used"
        : condParam === "new" || condParam === "used"
          ? condParam
          : "all",
  };
}

export function TiresCatalogClient({ mode = "all" }: { mode?: "all" | "used" }) {
  const { locale, brands, tires, addToCart } = useShop();
  const availableBrands = useMemo(() => {
    const names = new Set<string>(brands.map((b) => b.name));
    for (const b of TIRE_BRANDS) names.add(b);
    for (const tire of tires) names.add(tire.brand);
    return Array.from(names);
  }, [brands, tires]);
  const t = COPY[locale];
  const searchParams = useSearchParams();
  const router = useRouter();
  const searchKey = searchParams.toString();

  const [prevSearchKey, setPrevSearchKey] = useState(searchKey);
  const [finder, setFinder] = useState<TireFilterState>(() =>
    parseFinderFromParams(searchParams, mode)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    const b = searchParams.get("brand");
    return b ? [b] : [];
  });
  const [tierFilter, setTierFilter] = useState<"all" | Tire["tier"]>("all");
  const [vehicleType, setVehicleType] = useState<VehicleType | "all">("all");
  const [minFuel, setMinFuel] = useState<"all" | "A" | "B" | "C">("all");
  const [minWet, setMinWet] = useState<"all" | "A" | "B" | "C">("all");
  const [only3Pmsf, setOnly3Pmsf] = useState(false);
  const [onlyXl, setOnlyXl] = useState(false);
  const [onlyRunFlat, setOnlyRunFlat] = useState(false);
  const [onlyRimProtector, setOnlyRimProtector] = useState(false);
  const [onlyEvReady, setOnlyEvReady] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minTread, setMinTread] = useState<number>(0);
  const [minDotYear, setMinDotYear] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [sortBy, setSortBy] = useState<SortOption>("recommended");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);

  if (searchKey !== prevSearchKey) {
    setPrevSearchKey(searchKey);
    setFinder(parseFinderFromParams(searchParams, mode));
    const b = searchParams.get("brand");
    setSelectedBrands(b ? [b] : []);
    setCurrentPage(1);
  }

  const urlCondition = searchParams.get("condition") as TireCondition | null;
  const effectiveCondition =
    mode === "used"
      ? "used"
      : finder.condition !== "all"
        ? finder.condition
        : urlCondition || "all";

  const filteredTires = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = tires.filter((tire) => {
      if (finder.width !== "all" && tire.width !== finder.width) return false;
      if (finder.aspectRatio !== "all" && tire.aspectRatio !== finder.aspectRatio)
        return false;
      if (finder.rimDiameter !== "all" && tire.rimDiameter !== finder.rimDiameter)
        return false;
      if (finder.season !== "all" && tire.season !== finder.season) return false;
      if (effectiveCondition !== "all" && tire.condition !== effectiveCondition)
        return false;
      if (q) {
        const hay = `${tire.brand} ${tire.model} ${formatTireSize(tire)} ${tire.homologation || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedBrands.length > 0 && !selectedBrands.includes(tire.brand))
        return false;
      if (tierFilter !== "all" && tire.tier !== tierFilter) return false;
      if (vehicleType !== "all" && tire.vehicleType !== vehicleType) return false;
      if (minFuel !== "all" && GRADE_RANK[tire.euLabel.fuel] < GRADE_RANK[minFuel])
        return false;
      if (minWet !== "all" && GRADE_RANK[tire.euLabel.wetGrip] < GRADE_RANK[minWet])
        return false;
      if (only3Pmsf && !tire.threePmsf) return false;
      if (onlyXl && !tire.xl) return false;
      if (onlyRunFlat && !tire.runFlat) return false;
      if (onlyRimProtector && !tire.rimProtector) return false;
      if (onlyEvReady && !tire.evReady) return false;
      if (inStockOnly && tire.stock <= 0) return false;
      if (tire.treadDepthMm < minTread) return false;
      if (minDotYear > 0 && tire.dotYear < minDotYear) return false;
      if (tire.price > maxPrice) return false;
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "tread-desc") {
      return [...list].sort((a, b) => b.treadDepthMm - a.treadDepthMm);
    }
    return list;
  }, [
    tires,
    finder,
    effectiveCondition,
    searchQuery,
    selectedBrands,
    tierFilter,
    vehicleType,
    minFuel,
    minWet,
    only3Pmsf,
    onlyXl,
    onlyRunFlat,
    onlyRimProtector,
    onlyEvReady,
    inStockOnly,
    minTread,
    minDotYear,
    maxPrice,
    sortBy,
  ]);

  const resetAllFilters = () => {
    setFinder({
      width: "all",
      aspectRatio: "all",
      rimDiameter: "all",
      season: "all",
      condition: mode === "used" ? "used" : "all",
    });
    setSearchQuery("");
    setSelectedBrands([]);
    setTierFilter("all");
    setVehicleType("all");
    setMinFuel("all");
    setMinWet("all");
    setOnly3Pmsf(false);
    setOnlyXl(false);
    setOnlyRunFlat(false);
    setOnlyRimProtector(false);
    setOnlyEvReady(false);
    setInStockOnly(false);
    setMinTread(0);
    setMinDotYear(0);
    setMaxPrice(500);
    setSortBy("recommended");
    setCurrentPage(1);
    router.replace(mode === "used" ? "/used-tires" : "/tires");
  };

  const totalPages = Math.max(1, Math.ceil(filteredTires.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedTires = filteredTires.slice(startIdx, startIdx + pageSize);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    document.getElementById("catalog-results")?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  return (
    <div className="bg-slate-50 flex-1">
      {/* Compact Dark Header with Finder */}
      <section className="bg-[#0B1220] text-white py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {mode === "used"
                ? locale === "en"
                  ? "Inspected Used Tires (A-Brand Occasion)"
                  : "Gekeurde Gebruikte Banden (A-Merk Occasion)"
                : t.catalog.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-1 max-w-2xl">
              {mode === "used"
                ? locale === "en"
                  ? "Save 45–60% on Michelin, Continental, Pirelli & Bridgestone used tires. Every tire is pressure-tested, DOT-verified, and laser-measured for tread depth."
                  : "Bespaar 45–60% op gebruikte Michelin, Continental, Pirelli & Bridgestone banden. Elke band is drukgetest, DOT-gecontroleerd en lasergemeten op profieldiepte."
                : t.hero.subtitle}
            </p>
          </div>
          <TireFinder
            locale={locale}
            filters={{ ...finder, condition: effectiveCondition }}
            onChange={(next) => {
              setFinder({
                ...next,
                condition: mode === "used" ? "used" : next.condition,
              });
              if (mode === "all" && urlCondition && next.condition !== urlCondition) {
                router.replace("/tires");
              }
            }}
            onSearchScroll={() => { }}
            onReset={resetAllFilters}
            matchCount={filteredTires.length}
          />
        </div>
      </section>

      {/* Catalog Grid + Sticky Advanced Sidebar */}
      <main id="catalog-results" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <p className="text-sm text-slate-600">
            {t.catalog.showing}{" "}
            <strong className="text-slate-900">
              {filteredTires.length === 0 ? 0 : startIdx + 1}–
              {Math.min(startIdx + pageSize, filteredTires.length)}
            </strong>{" "}
            {t.catalog.of}{" "}
            <strong className="text-slate-900">{filteredTires.length}</strong>{" "}
            {t.catalog.tires}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {mode === "all" && (
              <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
                {(["all", "new", "used"] as const).map((cond) => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => {
                      setFinder({ ...finder, condition: cond });
                      if (urlCondition) router.replace("/tires");
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${effectiveCondition === cond
                      ? "bg-[#0066FF] text-white"
                      : "text-slate-600 hover:text-slate-900"
                      }`}
                  >
                    {cond === "all" ? t.finder.all : t.conditions[cond]}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-2 h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 cursor-pointer"
            >
              <FilterIcon className="w-4 h-4" />
              {t.catalog.filters}
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 hidden sm:inline">
                {t.catalog.sortBy}
              </span>
              <select
                aria-label={t.catalog.sortBy}
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as SortOption);
                  setCurrentPage(1);
                }}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800 focus:border-[#0066FF] focus:outline-none"
              >
                <option value="recommended">{t.catalog.sortPopular}</option>
                <option value="price-asc">{t.catalog.sortPriceAsc}</option>
                <option value="price-desc">{t.catalog.sortPriceDesc}</option>
                <option value="tread-desc">{t.catalog.sortTread}</option>
              </select>

              <select
                aria-label="Items per page"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-800 focus:border-[#0066FF] focus:outline-none"
              >
                <option value={9}>9 / page</option>
                <option value={12}>12 / page</option>
                <option value={18}>18 / page</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sticky Advanced Filters Sidebar */}
          <aside
            className={`lg:col-span-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto bg-white rounded-2xl border border-slate-200 p-5 space-y-5 ${mobileFiltersOpen ? "block" : "hidden lg:block"
              }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                {t.catalog.filters}
              </h2>
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-semibold text-[#0066FF] hover:underline cursor-pointer"
              >
                {t.catalog.clearFilters}
              </button>
            </div>

            {/* Keyword Search */}
            <div>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  locale === "en"
                    ? "Search model, brand, OE..."
                    : "Zoek model, merk, OE..."
                }
                className="w-full h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-[#0066FF] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Tire Tier */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                {locale === "en" ? "Brand Tier" : "Merkklasse"}
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {(["all", "premium", "midrange", "budget"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setTierFilter(tier)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${tierFilter === tier
                      ? "bg-blue-50 text-[#0066FF] border border-blue-200"
                      : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                  >
                    {tier === "all" ? t.finder.all : tier}
                  </button>
                ))}
              </div>
            </div>

            {/* Brands */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                {t.catalog.brand}
              </h3>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {availableBrands.map((brand) => (
                  <label
                    key={brand}
                    className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className="w-4 h-4 rounded accent-[#0066FF]"
                    />
                    <span>{brand}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Vehicle Type */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                {t.catalog.vehicleType}
              </h3>
              <div className="space-y-1">
                {(["all", "car", "suv", "van"] as const).map((vt) => (
                  <button
                    key={vt}
                    type="button"
                    onClick={() => setVehicleType(vt)}
                    className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${vehicleType === vt
                      ? "bg-blue-50 text-[#0066FF] border border-blue-200"
                      : "text-slate-700 hover:bg-slate-50"
                      }`}
                  >
                    {vt === "all" ? t.finder.all : t.vehicles[vt]}
                  </button>
                ))}
              </div>
            </div>

            {/* EU Tire Label Filters */}
            <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-slate-100">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Fuel
                </label>
                <select
                  value={minFuel}
                  onChange={(e) => setMinFuel(e.target.value as "all" | "A" | "B" | "C")}
                  className="w-full h-9 rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-semibold"
                >
                  <option value="all">{t.finder.all}</option>
                  <option value="A">A</option>
                  <option value="B">B+</option>
                  <option value="C">C+</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Wet Grip
                </label>
                <select
                  value={minWet}
                  onChange={(e) => setMinWet(e.target.value as "all" | "A" | "B" | "C")}
                  className="w-full h-9 rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-semibold"
                >
                  <option value="all">{t.finder.all}</option>
                  <option value="A">A</option>
                  <option value="B">B+</option>
                  <option value="C">C+</option>
                </select>
              </div>
            </div>

            {/* Special Features */}
            <div className="pt-1 border-t border-slate-100 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {locale === "en" ? "Features" : "Kenmerken"}
              </h3>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={only3Pmsf}
                  onChange={(e) => setOnly3Pmsf(e.target.checked)}
                  className="w-4 h-4 accent-[#0066FF]"
                />
                3PMSF (Snow Certified)
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyXl}
                  onChange={(e) => setOnlyXl(e.target.checked)}
                  className="w-4 h-4 accent-[#0066FF]"
                />
                XL (Extra Load)
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyRunFlat}
                  onChange={(e) => setOnlyRunFlat(e.target.checked)}
                  className="w-4 h-4 accent-[#0066FF]"
                />
                RunFlat (RFT)
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyRimProtector}
                  onChange={(e) => setOnlyRimProtector(e.target.checked)}
                  className="w-4 h-4 accent-[#0066FF]"
                />
                Rim Protector (MFS/FR)
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyEvReady}
                  onChange={(e) => setOnlyEvReady(e.target.checked)}
                  className="w-4 h-4 accent-[#0066FF]"
                />
                EV-Ready / Acoustic
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#0066FF]"
                />
                {locale === "en" ? "In Stock Only" : "Alleen Op Voorraad"}
              </label>
            </div>

            {/* Min Tread & Min DOT */}
            <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-slate-100">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  {t.catalog.treadLabel}
                </label>
                <select
                  aria-label={t.catalog.minTread}
                  value={minTread}
                  onChange={(e) => setMinTread(Number(e.target.value))}
                  className="w-full h-9 rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-semibold"
                >
                  <option value={0}>{t.finder.all}</option>
                  <option value={6}>6.0 mm+</option>
                  <option value={6.5}>6.5 mm+</option>
                  <option value={7}>7.0 mm+</option>
                  <option value={8}>8.0 mm</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  DOT Year
                </label>
                <select
                  value={minDotYear}
                  onChange={(e) => setMinDotYear(Number(e.target.value))}
                  className="w-full h-9 rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-semibold"
                >
                  <option value={0}>{t.finder.all}</option>
                  <option value={2022}>2022+</option>
                  <option value={2023}>2023+</option>
                  <option value={2024}>2024+</option>
                  <option value={2026}>2026</option>
                </select>
              </div>
            </div>

            {/* Max Price */}
            <div className="pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span className="uppercase tracking-wider">{t.catalog.maxPrice}</span>
                <span className="font-mono text-slate-900">€{maxPrice}</span>
              </div>
              <input
                type="range"
                min={35}
                max={500}
                step={5}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#0066FF]"
              />
            </div>
          </aside>

          {/* 3-Column TireCard Grid */}
          <div className="lg:col-span-9">
            {filteredTires.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
                <h3 className="text-lg font-bold text-slate-900">
                  {t.catalog.noResultsTitle}
                </h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  {t.catalog.noResultsDesc}
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-2 px-5 h-10 rounded-xl bg-[#0066FF] text-white text-sm font-semibold cursor-pointer"
                >
                  {t.catalog.clearFilters}
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {paginatedTires.map((tire) => (
                    <TireCard
                      key={tire.id}
                      tire={tire}
                      locale={locale}
                      onAddToCart={addToCart}
                    />
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Pagination"
                    className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 px-5 py-3.5"
                  >
                    <div className="text-xs font-medium text-slate-500">
                      {locale === "en"
                        ? `Page ${safePage} of ${totalPages}`
                        : `Pagina ${safePage} van ${totalPages}`}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => goToPage(safePage - 1)}
                        className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        ← {locale === "en" ? "Prev" : "Vorige"}
                      </button>

                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => goToPage(p)}
                          className={`w-9 h-9 rounded-xl text-xs font-bold transition-colors cursor-pointer ${p === safePage
                            ? "bg-[#0066FF] text-white"
                            : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                            }`}
                        >
                          {p}
                        </button>
                      ))}

                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => goToPage(safePage + 1)}
                        className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        {locale === "en" ? "Next" : "Volgende"} →
                      </button>
                    </div>
                  </nav>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
