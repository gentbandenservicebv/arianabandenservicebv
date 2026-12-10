"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  formatTireSize,
  type EuGrade,
  type Tire,
} from "@/lib/tires";
import { COPY } from "@/lib/i18n";
import { getMountingFeeForRim } from "@/lib/settings";
import { useShop } from "./ShopProvider";
import {
  CheckIcon,
  FuelPumpIcon,
  SeasonIcon,
  ShieldCheckIcon,
  SoundWaveIcon,
  TireGraphic,
  TruckIcon,
  WetGripIcon,
  WrenchIcon,
} from "./Icons";
import { TireCard } from "./TireCard";

const GRADE_COLOR: Record<EuGrade, string> = {
  A: "bg-emerald-600 text-white",
  B: "bg-lime-600 text-white",
  C: "bg-amber-500 text-slate-950",
  D: "bg-orange-500 text-white",
  E: "bg-red-600 text-white",
};

type DetailTab = "description" | "specs" | "label" | "mounting";

export function TireDetailClient({ tire }: { tire: Tire }) {
  const { locale, settings, tires, addToCart } = useShop();
  const t = COPY[locale];
  const [qty, setQty] = useState<number>(Math.min(4, tire.stock));
  const [justAdded, setJustAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("description");

  const liveTire = tires.find((item) => item.id === tire.id) ?? tire;
  const galleryImages = liveTire.images?.length
    ? liveTire.images
    : liveTire.imageUrl
      ? [liveTire.imageUrl]
      : [];
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const currentImage = galleryImages[activeImageIdx] ?? galleryImages[0];

  const treadPct = Math.min(100, Math.round((liveTire.treadDepthMm / 8.0) * 100));
  const discountPct =
    liveTire.originalPrice && liveTire.originalPrice > liveTire.price
      ? Math.round(
          ((liveTire.originalPrice - liveTire.price) / liveTire.originalPrice) * 100
        )
      : 0;

  const sameSizeAlternatives = tires
    .filter(
      (other) =>
        other.id !== liveTire.id &&
        other.width === liveTire.width &&
        other.aspectRatio === liveTire.aspectRatio &&
        other.rimDiameter === liveTire.rimDiameter
    )
    .slice(0, 3);

  const handleAdd = () => {
    addToCart(liveTire, qty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const tabs: { id: DetailTab; label: string }[] =
    locale === "en"
      ? [
          { id: "description", label: "Description" },
          { id: "specs", label: "Technical Specifications" },
          { id: "label", label: "EU Tire Label" },
          { id: "mounting", label: "Mounting & Delivery" },
        ]
      : [
          { id: "description", label: "Beschrijving" },
          { id: "specs", label: "Technische Specificaties" },
          { id: "label", label: "EU-Bandenlabel" },
          { id: "mounting", label: "Montage & Levering" },
        ];

  return (
    <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-500">
        <Link href="/" className="hover:text-[#0066FF]">
          Home
        </Link>
        <span>/</span>
        <Link href="/tires" className="hover:text-[#0066FF]">
          {t.nav.catalog}
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-semibold truncate">
          {liveTire.brand} {liveTire.model} ({formatTireSize(liveTire)})
        </span>
      </nav>

      {/* Top Product Showcase Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Visual + Thumbnails + Quick EU Label */}
        <div className="lg:col-span-5 space-y-5">
          <div className="aspect-square rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center p-8 relative overflow-hidden">
            {currentImage ? (
              <Image
                src={currentImage}
                alt={`${liveTire.brand} ${liveTire.model}`}
                fill
                className="object-cover"
              />
            ) : (
              <TireGraphic className="w-56 h-56 sm:w-64 sm:h-64" />
            )}
            {discountPct > 0 && (
              <span className="absolute top-4 right-4 px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-extrabold">
                -{discountPct}%
              </span>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="grid grid-cols-4 gap-2.5">
              {galleryImages.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-colors cursor-pointer ${
                    idx === activeImageIdx
                      ? "border-[#0066FF]"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <Image
                    src={src}
                    alt={`${liveTire.brand} ${liveTire.model} view ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Compact EU Label Summary (Icons) */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-3 gap-3">
            <div
              className="bg-white rounded-xl p-3 border border-slate-200 flex items-center justify-center gap-2.5"
              title={t.modal.fuel}
              aria-label={`${t.modal.fuel}: ${liveTire.euLabel.fuel}`}
            >
              <FuelPumpIcon className="w-5 h-5 text-slate-600 shrink-0" />
              <span
                className={`inline-flex w-7 h-7 rounded-lg items-center justify-center font-extrabold text-xs ${GRADE_COLOR[liveTire.euLabel.fuel]}`}
              >
                {liveTire.euLabel.fuel}
              </span>
            </div>
            <div
              className="bg-white rounded-xl p-3 border border-slate-200 flex items-center justify-center gap-2.5"
              title={t.modal.wet}
              aria-label={`${t.modal.wet}: ${liveTire.euLabel.wetGrip}`}
            >
              <WetGripIcon className="w-5 h-5 text-[#0066FF] shrink-0" />
              <span
                className={`inline-flex w-7 h-7 rounded-lg items-center justify-center font-extrabold text-xs ${GRADE_COLOR[liveTire.euLabel.wetGrip]}`}
              >
                {liveTire.euLabel.wetGrip}
              </span>
            </div>
            <div
              className="bg-white rounded-xl p-3 border border-slate-200 flex items-center justify-center gap-2"
              title={t.modal.noise}
              aria-label={`${t.modal.noise}: ${liveTire.euLabel.noiseDb} dB`}
            >
              <SoundWaveIcon className="w-5 h-5 text-slate-700 shrink-0" />
              <span className="font-mono font-extrabold text-sm text-slate-900">
                {liveTire.euLabel.noiseDb} dB
              </span>
            </div>
          </div>
        </div>

        {/* Right Info + Purchase Box */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  liveTire.condition === "new"
                    ? "bg-blue-50 text-[#0066FF] border border-blue-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {t.conditions[liveTire.condition]}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                <SeasonIcon season={liveTire.season} className="w-4 h-4" />
                {t.seasons[liveTire.season]}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                {t.vehicles[liveTire.vehicleType]}
              </span>
              {liveTire.threePmsf && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800">
                  3PMSF
                </span>
              )}
              {liveTire.evReady && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  EV
                </span>
              )}
              {liveTire.homologation && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-800">
                  OE: {liveTire.homologation}
                </span>
              )}
            </div>

            <div>
              <div className="text-sm font-extrabold uppercase tracking-wider text-[#0066FF]">
                {liveTire.brand}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mt-1">
                {liveTire.model}
              </h1>
              <div className="mt-2 inline-flex items-center gap-2 font-mono text-base font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-xl">
                <span>
                  {formatTireSize(liveTire)} {liveTire.loadIndex}
                  {liveTire.speedIndex}
                </span>
                {liveTire.xl && (
                  <span className="text-xs px-1.5 py-0.5 rounded bg-slate-800 text-white">
                    XL
                  </span>
                )}
                {liveTire.runFlat && (
                  <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">
                    RFT
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {liveTire.condition === "new" ? t.modal.newDesc : t.modal.usedDesc}
            </p>

            {/* Tread Depth Gauge */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-2">
                <span className="text-slate-700">{t.modal.treadDepth}</span>
                <span className="font-mono text-slate-900">
                  {liveTire.treadDepthMm.toFixed(1)} mm / 8.0 mm ({treadPct}%)
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    liveTire.condition === "new" ? "bg-[#0066FF]" : "bg-emerald-500"
                  }`}
                  style={{ width: `${treadPct}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-slate-400">
                <span>1.6 mm (EU Legal Min.)</span>
                <span>4.0 mm (Winter Rec.)</span>
                <span>8.0 mm (New)</span>
              </div>
            </div>

            {/* Highlights */}
            <ul className="space-y-2 pt-1">
              {liveTire.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2.5 text-sm text-slate-700">
                  <CheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Price & Add to Cart Box */}
          <div className="pt-6 border-t border-slate-200 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                {liveTire.originalPrice && (
                  <div className="text-sm text-slate-400 line-through">
                    €{liveTire.originalPrice.toFixed(2)}
                  </div>
                )}
                <div className="text-4xl font-extrabold tracking-tight text-slate-900">
                  €{liveTire.price.toFixed(2)}
                  <span className="text-sm font-medium text-slate-500 ml-1.5">
                    {t.catalog.perTire} ({t.catalog.inclVat})
                  </span>
                </div>
              </div>

              <div
                className={`text-sm font-semibold ${
                  (liveTire.inStockWorkshop ?? true)
                    ? "text-emerald-700"
                    : "text-sky-700"
                }`}
              >
                {(liveTire.inStockWorkshop ?? true)
                  ? locale === "en"
                    ? `In Workshop (${liveTire.stock}) — Mounting from tomorrow`
                    : `Direct op voorraad (${liveTire.stock}) — Montage vanaf morgen`
                  : locale === "en"
                    ? "On Order (2–3 working days, 4–5 days weekend)"
                    : "Op bestelling (2–3 werkdagen, weekend 4–5 dagen)"}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label={t.modal.quantity}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="h-12 rounded-xl border border-slate-300 bg-white px-4 text-base font-bold text-slate-900"
              >
                {[1, 2, 3, 4]
                  .filter((n) => n <= liveTire.stock)
                  .map((n) => (
                    <option key={n} value={n}>
                      {n}x
                    </option>
                  ))}
              </select>

              <button
                type="button"
                onClick={handleAdd}
                className={`flex-1 min-w-[200px] h-12 rounded-xl font-bold text-base inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  justAdded
                    ? "bg-emerald-600 text-white"
                    : "bg-[#0066FF] hover:bg-[#0052CC] text-white shadow-md shadow-[#0066FF]/20"
                }`}
              >
                {justAdded ? (
                  <>
                    <CheckIcon className="w-5 h-5" />
                    <span>{t.catalog.added}</span>
                  </>
                ) : (
                  <span>
                    {t.modal.addToCart} — €{(liveTire.price * qty).toFixed(2)}
                  </span>
                )}
              </button>

              <Link
                href={`/book/${liveTire.id}`}
                className="h-12 px-5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-sm font-bold text-[#0066FF] inline-flex items-center justify-center transition-colors"
              >
                {locale === "en" ? "Book Appointment" : "Afspraak Maken"}
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <WrenchIcon className="w-4 h-4 text-[#0066FF] shrink-0" />
                <span>
                  €{getMountingFeeForRim(settings, liveTire.rimDiameter).toFixed(2)} /{" "}
                  {locale === "en"
                    ? `tire mounting (R${liveTire.rimDiameter})`
                    : `band montage (R${liveTire.rimDiameter})`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <TruckIcon className="w-4 h-4 text-[#0066FF] shrink-0" />
                <span>Free delivery from 2 tires</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheckIcon className="w-4 h-4 text-[#0066FF] shrink-0" />
                <span>Workshop inspected</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bandenleader-Style Tabbed Section Under the Tire */}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div
          role="tablist"
          aria-label="Tire information tabs"
          className="flex overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-4 sm:px-6"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-4 text-sm font-bold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  active
                    ? "border-[#0066FF] text-[#0066FF] bg-white"
                    : "border-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6 sm:p-8">
          {/* TAB 1: Description */}
          {activeTab === "description" && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">
                {liveTire.brand} {liveTire.model} — {formatTireSize(liveTire)}
              </h2>
              {liveTire.description ? (
                <div
                  className="tiptap-content text-sm sm:text-base text-slate-700 leading-relaxed max-w-4xl"
                  dangerouslySetInnerHTML={{ __html: liveTire.description }}
                />
              ) : (
                <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed max-w-3xl">
                  <p>
                    {liveTire.condition === "new" ? t.modal.newDesc : t.modal.usedDesc}
                  </p>
                  <ul className="list-disc pl-5 space-y-1">
                    {liveTire.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Technical Specifications */}
          {activeTab === "specs" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              {[
                { label: "Brand", value: liveTire.brand },
                { label: "Model", value: liveTire.model },
                { label: t.modal.size, value: formatTireSize(liveTire), mono: true },
                {
                  label: t.modal.loadSpeed,
                  value: `${liveTire.loadIndex}${liveTire.speedIndex}`,
                  mono: true,
                },
                { label: t.modal.season, value: t.seasons[liveTire.season] },
                { label: t.modal.condition, value: t.conditions[liveTire.condition] },
                {
                  label: t.modal.treadDepth,
                  value: `${liveTire.treadDepthMm.toFixed(1)} mm`,
                  mono: true,
                },
                {
                  label: "DOT",
                  value: liveTire.dotCode
                    ? `${liveTire.dotCode} (${liveTire.dotYear})`
                    : String(liveTire.dotYear),
                  mono: true,
                },
                { label: t.modal.vehicle, value: t.vehicles[liveTire.vehicleType] },
                {
                  label: "3PMSF Snow Certified",
                  value: liveTire.threePmsf ? "Yes (Alpine Certified)" : "No",
                },
                {
                  label: "Rim Protector",
                  value: liveTire.rimProtector ? "Yes (MFS / FR)" : "Standard",
                },
                {
                  label: "Extra Load (XL)",
                  value: liveTire.xl ? "Yes (XL Reinforced)" : "Standard Load",
                },
                {
                  label: "RunFlat (RFT)",
                  value: liveTire.runFlat ? "Yes" : "No",
                },
                {
                  label: "EV-Ready / Acoustic",
                  value: liveTire.evReady ? "Yes" : "Standard",
                },
                {
                  label: "OE Homologation",
                  value: liveTire.homologation || "Universal",
                  mono: true,
                },
                {
                  label: "Repair History",
                  value:
                    liveTire.repairHistory === "mushroom_plug"
                      ? "Pro Mushroom Plug"
                      : "None (Clean)",
                },
                {
                  label: "EAN / SKU",
                  value: liveTire.ean || "—",
                  mono: true,
                },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-4"
                >
                  <span className="text-xs font-medium text-slate-500">{spec.label}</span>
                  <span
                    className={`font-bold text-slate-900 text-right ${
                      spec.mono ? "font-mono" : ""
                    }`}
                  >
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: EU Tire Label */}
          {activeTab === "label" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-bold text-slate-900">
                    <FuelPumpIcon className="w-5 h-5 text-slate-600" />
                    <span>{t.modal.fuel}</span>
                  </span>
                  <span
                    className={`w-8 h-8 rounded-lg inline-flex items-center justify-center font-extrabold text-sm ${GRADE_COLOR[liveTire.euLabel.fuel]}`}
                  >
                    {liveTire.euLabel.fuel}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Rolling resistance rating from A (lowest fuel consumption) to E under EU Regulation 2020/740.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-bold text-slate-900">
                    <WetGripIcon className="w-5 h-5 text-[#0066FF]" />
                    <span>{t.modal.wet}</span>
                  </span>
                  <span
                    className={`w-8 h-8 rounded-lg inline-flex items-center justify-center font-extrabold text-sm ${GRADE_COLOR[liveTire.euLabel.wetGrip]}`}
                  >
                    {liveTire.euLabel.wetGrip}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Wet braking safety class from A (shortest wet stopping distance) to E.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-bold text-slate-900">
                    <SoundWaveIcon className="w-5 h-5 text-slate-700" />
                    <span>{t.modal.noise}</span>
                  </span>
                  <span className="font-mono font-extrabold text-base text-slate-900">
                    {liveTire.euLabel.noiseDb} dB • Class {liveTire.euLabel.noiseClass || "B"}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  External rolling noise measured in decibels and categorized from Class A (quietest) to C.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: Mounting & Delivery */}
          {activeTab === "mounting" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
                <div className="flex items-center gap-2.5 text-[#0066FF] font-extrabold">
                  <WrenchIcon className="w-5 h-5" />
                  <span>Ariana Bandenservice Workshop Mounting</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Book a workshop slot for €17.50 per tire (includes new rubber valve, digital balancing, and old tire disposal). Add 3D wheel alignment for €59.00.
                </p>
                <Link
                  href={`/book/${liveTire.id}`}
                  className="inline-flex items-center h-10 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold"
                >
                  Book Appointment for This Tire →
                </Link>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center gap-2.5 text-slate-900 font-extrabold">
                  <TruckIcon className="w-5 h-5 text-[#0066FF]" />
                  <span>Fast Home / Garage Delivery</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Free shipping across NL & BE when ordering 2 or more tires (€12.50 for a single tire). Orders placed before 15:00 ship the same working day.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Same-Size Alternatives */}
      {sameSizeAlternatives.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {locale === "en"
                ? `More tires in ${formatTireSize(liveTire)}`
                : `Meer banden in ${formatTireSize(liveTire)}`}
            </h2>
            <Link
              href={`/tires?width=${liveTire.width}&ratio=${liveTire.aspectRatio}&rim=${liveTire.rimDiameter}`}
              className="text-sm font-bold text-[#0066FF] hover:underline"
            >
              {locale === "en" ? "View all →" : "Bekijk alle →"}
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sameSizeAlternatives.map((alt) => (
              <TireCard
                key={alt.id}
                tire={alt}
                locale={locale}
                onAddToCart={addToCart}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
