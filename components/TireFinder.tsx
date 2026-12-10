"use client";

import React from "react";
import {
  TIRE_WIDTHS,
  TIRE_RATIOS,
  TIRE_RIMS,
  type TireSeason,
  type TireCondition,
} from "@/lib/tires";
import { COPY, type Locale } from "@/lib/i18n";
import { SearchIcon } from "./Icons";

export interface TireFilterState {
  width: number | "all";
  aspectRatio: number | "all";
  rimDiameter: number | "all";
  season: TireSeason | "all";
  condition: TireCondition | "all";
}

interface TireFinderProps {
  locale: Locale;
  filters: TireFilterState;
  onChange: (next: TireFilterState) => void;
  onSearchScroll: () => void;
  onReset: () => void;
  matchCount: number;
}

const POPULAR_SIZES = [
  { width: 205, aspectRatio: 55, rimDiameter: 16, label: "205/55 R16" },
  { width: 225, aspectRatio: 45, rimDiameter: 17, label: "225/45 R17" },
  { width: 225, aspectRatio: 40, rimDiameter: 18, label: "225/40 R18" },
  { width: 195, aspectRatio: 65, rimDiameter: 15, label: "195/65 R15" },
  { width: 235, aspectRatio: 55, rimDiameter: 19, label: "235/55 R19" },
] as const;

export function TireFinder({
  locale,
  filters,
  onChange,
  onSearchScroll,
  onReset,
  matchCount,
}: TireFinderProps) {
  const t = COPY[locale];

  const displayWidth = filters.width === "all" ? "205" : String(filters.width);
  const displayRatio = filters.aspectRatio === "all" ? "55" : String(filters.aspectRatio);
  const displayRim = filters.rimDiameter === "all" ? "16" : String(filters.rimDiameter);

  return (
    <div className="bg-white rounded-2xl shadow-xl shadow-slate-900/15 border border-slate-200 p-5 sm:p-6 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            {t.finder.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">{t.finder.subtitle}</p>
        </div>

        {/* Visual sidewall preview pill */}
        <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 font-mono text-sm font-bold text-white tracking-wider">
          <span className="text-sky-400">{displayWidth}</span>
          <span className="text-slate-400">/</span>
          <span className="text-emerald-400">{displayRatio}</span>
          <span className="text-slate-400">R</span>
          <span className="text-amber-400">{displayRim}</span>
        </div>
      </div>

      {/* Primary Size & Attribute Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            {t.finder.width}
          </label>
          <select
            aria-label={t.finder.width}
            value={filters.width}
            onChange={(e) =>
              onChange({
                ...filters,
                width: e.target.value === "all" ? "all" : Number(e.target.value),
              })
            }
            className="w-full h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF]/20"
          >
            <option value="all">{t.finder.allSizes}</option>
            {TIRE_WIDTHS.map((w) => (
              <option key={w} value={w}>
                {w} mm
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            {t.finder.ratio}
          </label>
          <select
            aria-label={t.finder.ratio}
            value={filters.aspectRatio}
            onChange={(e) =>
              onChange({
                ...filters,
                aspectRatio: e.target.value === "all" ? "all" : Number(e.target.value),
              })
            }
            className="w-full h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF]/20"
          >
            <option value="all">{t.finder.all}</option>
            {TIRE_RATIOS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            {t.finder.rim}
          </label>
          <select
            aria-label={t.finder.rim}
            value={filters.rimDiameter}
            onChange={(e) =>
              onChange({
                ...filters,
                rimDiameter: e.target.value === "all" ? "all" : Number(e.target.value),
              })
            }
            className="w-full h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF]/20"
          >
            <option value="all">{t.finder.all}</option>
            {TIRE_RIMS.map((rim) => (
              <option key={rim} value={rim}>
                R{rim}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            {t.finder.season}
          </label>
          <select
            aria-label={t.finder.season}
            value={filters.season}
            onChange={(e) =>
              onChange({
                ...filters,
                season: e.target.value as TireSeason | "all",
              })
            }
            className="w-full h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF]/20"
          >
            <option value="all">{t.finder.all}</option>
            <option value="summer">{t.seasons.summer}</option>
            <option value="winter">{t.seasons.winter}</option>
            <option value="all-season">{t.seasons["all-season"]}</option>
          </select>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            {t.finder.condition}
          </label>
          <select
            aria-label={t.finder.condition}
            value={filters.condition}
            onChange={(e) =>
              onChange({
                ...filters,
                condition: e.target.value as TireCondition | "all",
              })
            }
            className="w-full h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF]/20"
          >
            <option value="all">{t.finder.all}</option>
            <option value="new">{t.conditions.new}</option>
            <option value="used">{t.conditions.used}</option>
          </select>
        </div>
      </div>

      {/* Quick Sizes + CTA Row */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-slate-500 mr-1">{t.finder.quickSizes}</span>
          {POPULAR_SIZES.map((s) => {
            const active =
              filters.width === s.width &&
              filters.aspectRatio === s.aspectRatio &&
              filters.rimDiameter === s.rimDiameter;
            return (
              <button
                key={s.label}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    width: s.width,
                    aspectRatio: s.aspectRatio,
                    rimDiameter: s.rimDiameter,
                  })
                }
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0066FF] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="h-11 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {t.finder.resetBtn}
          </button>
          <button
            type="button"
            onClick={onSearchScroll}
            className="h-11 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] active:scale-[0.99] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm shadow-[#0066FF]/25 transition-all cursor-pointer"
          >
            <SearchIcon className="w-4 h-4" />
            <span>
              {t.finder.searchBtn} ({matchCount})
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
