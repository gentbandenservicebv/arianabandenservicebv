"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatTireSize, type EuGrade, type Tire } from "@/lib/tires";
import { COPY, type Locale } from "@/lib/i18n";
import { CheckIcon, SeasonIcon, TireGraphic } from "./Icons";

interface TireCardProps {
  tire: Tire;
  locale: Locale;
  onAddToCart: (tire: Tire, quantity: number) => void;
}

const GRADE_COLOR: Record<EuGrade, string> = {
  A: "bg-emerald-600 text-white",
  B: "bg-lime-600 text-white",
  C: "bg-amber-500 text-slate-950",
  D: "bg-orange-500 text-white",
  E: "bg-red-600 text-white",
};

export function TireCard({ tire, locale, onAddToCart }: TireCardProps) {
  const t = COPY[locale];
  const [qty, setQty] = useState<number>(Math.min(4, tire.stock));
  const [justAdded, setJustAdded] = useState(false);

  const treadPct = Math.min(100, Math.round((tire.treadDepthMm / 8.0) * 100));

  const handleAdd = () => {
    onAddToCart(tire, qty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const maxQtyOptions = [1, 2, 4].filter((n) => n <= tire.stock);
  if (maxQtyOptions.length === 0) maxQtyOptions.push(1);

  return (
    <article className="group bg-white rounded-2xl border border-slate-200 hover:border-[#0066FF]/50 hover:shadow-xl hover:shadow-slate-900/5 transition-all duration-200 flex flex-col overflow-hidden">
      {/* Large Tire Image Showcase */}
      <Link
        href={`/tires/${tire.id}`}
        className="relative h-56 sm:h-64 w-full bg-slate-50 border-b border-slate-100 flex items-center justify-center overflow-hidden"
        aria-label={`${tire.brand} ${tire.model}`}
      >
        {(tire.images?.[0] || tire.imageUrl) ? (
          <Image
            src={tire.images?.[0] || tire.imageUrl || ""}
            alt={`${tire.brand} ${tire.model}`}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <TireGraphic className="w-40 h-40 sm:w-44 sm:h-44 group-hover:scale-105 transition-transform duration-300" />
        )}

        {/* Corner Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center gap-1.5">
          {tire.condition === "new" ? (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-blue-600 text-white shadow-xs">
              {t.conditions.new}
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-amber-500 text-slate-950 shadow-xs">
              {t.conditions.used}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-slate-800 border border-slate-200 shadow-xs">
            <SeasonIcon season={tire.season} className="w-3.5 h-3.5" />
            {t.seasons[tire.season]}
          </span>
        </div>
      </Link>

      {/* Main Content */}
      <div className="p-6 flex flex-col flex-1 gap-4">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0066FF]">
            {tire.brand}
          </div>
          <Link
            href={`/tires/${tire.id}`}
            className="block font-extrabold text-xl text-slate-900 hover:text-[#0066FF] transition-colors leading-snug mt-0.5"
          >
            {tire.model}
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
              {formatTireSize(tire)} {tire.loadIndex}
              {tire.speedIndex}
            </span>
            {tire.xl && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-800 text-white">
                XL
              </span>
            )}
            {tire.runFlat && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                RFT
              </span>
            )}
            {tire.threePmsf && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-sky-100 text-sky-800">
                3PMSF
              </span>
            )}
            {tire.evReady && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                EV
              </span>
            )}
            {tire.homologation && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-200 text-slate-800">
                {tire.homologation}
              </span>
            )}
          </div>
        </div>

        {/* Tread Depth Bar & DOT */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>
              {t.catalog.treadLabel}:{" "}
              <strong className="text-slate-900">{tire.treadDepthMm.toFixed(1)} mm</strong>
            </span>
            <span>
              {t.catalog.dotLabel}: <strong className="text-slate-900">{tire.dotYear}</strong>
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                tire.condition === "new" ? "bg-[#0066FF]" : "bg-emerald-500"
              }`}
              style={{ width: `${treadPct}%` }}
            />
          </div>
        </div>

        {/* EU Tire Label Strip */}
        <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-2" title={t.modal.fuel}>
            <span className="text-slate-500 font-medium">Fuel</span>
            <span
              className={`w-6 h-6 rounded-md inline-flex items-center justify-center font-bold text-xs ${GRADE_COLOR[tire.euLabel.fuel]}`}
            >
              {tire.euLabel.fuel}
            </span>
          </div>
          <div className="flex items-center gap-2" title={t.modal.wet}>
            <span className="text-slate-500 font-medium">Wet</span>
            <span
              className={`w-6 h-6 rounded-md inline-flex items-center justify-center font-bold text-xs ${GRADE_COLOR[tire.euLabel.wetGrip]}`}
            >
              {tire.euLabel.wetGrip}
            </span>
          </div>
          <div className="flex items-center gap-1.5" title={t.modal.noise}>
            <span className="text-slate-500 font-medium">Noise</span>
            <span className="font-mono font-bold text-slate-800">{tire.euLabel.noiseDb} dB</span>
          </div>
        </div>

        {/* Stock + Price */}
        <div className="flex items-end justify-between mt-auto pt-1">
          <div>
            {(tire.inStockWorkshop ?? true) ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {locale === "en"
                  ? `In Workshop (${tire.stock}) • Next-day fit`
                  : `Direct op voorraad (${tire.stock})`}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                {locale === "en"
                  ? "On Order (2–3 workdays)"
                  : "Op bestelling (2–3 werkdagen)"}
              </span>
            )}
            <div className="text-xs text-slate-400 mt-0.5">{t.catalog.inclVat}</div>
          </div>

          <div className="text-right">
            {tire.originalPrice && (
              <div className="text-sm text-slate-400 line-through">
                €{tire.originalPrice.toFixed(2)}
              </div>
            )}
            <div className="text-3xl font-extrabold tracking-tight text-slate-900">
              €{tire.price.toFixed(2)}
              <span className="text-xs font-medium text-slate-500 ml-1">
                {t.catalog.perTire}
              </span>
            </div>
          </div>
        </div>

        {/* Clean Action Footer */}
        <div className="pt-1">
          <div className="flex items-center gap-2">
            <select
              aria-label={t.modal.quantity}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="h-11 rounded-xl border border-slate-300 bg-white px-2.5 text-sm font-bold text-slate-900 focus:border-[#0066FF] focus:outline-none shrink-0"
            >
              {maxQtyOptions.map((n) => (
                <option key={n} value={n}>
                  {n}x
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleAdd}
              className={`flex-1 min-w-0 h-11 px-3 rounded-xl font-semibold text-sm whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                justAdded
                  ? "bg-emerald-600 text-white"
                  : "bg-[#0066FF] hover:bg-[#0052CC] text-white shadow-sm shadow-[#0066FF]/20"
              }`}
            >
              {justAdded ? (
                <>
                  <CheckIcon className="w-4 h-4 shrink-0" />
                  <span>{t.catalog.added}</span>
                </>
              ) : (
                <span>{t.catalog.addToCart}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
