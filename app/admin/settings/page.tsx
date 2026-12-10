"use client";

import React, { useState } from "react";
import { useShop } from "@/components/ShopProvider";

export default function AdminSettingsPage() {
  const { settings, updateSettings } = useShop();

  const [shopName, setShopName] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [openingHours, setOpeningHours] = useState<string | null>(null);
  const [promoBannerEn, setPromoBannerEn] = useState<string | null>(null);
  const [promoBannerNl, setPromoBannerNl] = useState<string | null>(null);
  const [defaultLocale, setDefaultLocale] = useState<"en" | "nl" | null>(null);
  const [mountingFeePerTire, setMountingFeePerTire] = useState<number | null>(null);
  const [mountingFeesByRim, setMountingFeesByRim] = useState<Record<string, number> | null>(null);
  const [newRimSize, setNewRimSize] = useState("");
  const [newRimFee, setNewRimFee] = useState("25");
  const [alignmentFee, setAlignmentFee] = useState<number | null>(null);
  const [seasonalSwapFee, setSeasonalSwapFee] = useState<number | null>(null);
  const [singleTireShipping, setSingleTireShipping] = useState<number | null>(null);
  const [freeShippingMinTires, setFreeShippingMinTires] = useState<number | null>(null);
  const [supplierLeadDays, setSupplierLeadDays] = useState<number | null>(null);
  const [appointmentTimeSlots, setAppointmentTimeSlots] = useState<string[] | null>(null);
  const [newTimeSlot, setNewTimeSlot] = useState("");
  const [maxBookingsPerSlot, setMaxBookingsPerSlot] = useState<number | null>(null);
  const [closedWeekdays, setClosedWeekdays] = useState<number[] | null>(null);
  const [enableStripeCheckout, setEnableStripeCheckout] = useState<boolean | null>(null);
  const [enableAppointments, setEnableAppointments] = useState<boolean | null>(null);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const val = {
    shopName: shopName ?? settings.shopName,
    address: address ?? settings.address,
    phone: phone ?? settings.phone,
    email: email ?? settings.email,
    openingHours: openingHours ?? settings.openingHours,
    promoBannerEn: promoBannerEn ?? settings.promoBannerEn,
    promoBannerNl: promoBannerNl ?? settings.promoBannerNl,
    defaultLocale: defaultLocale ?? settings.defaultLocale,
    mountingFeePerTire: mountingFeePerTire ?? settings.mountingFeePerTire,
    mountingFeesByRim: mountingFeesByRim ?? settings.mountingFeesByRim,
    alignmentFee: alignmentFee ?? settings.alignmentFee,
    seasonalSwapFee: seasonalSwapFee ?? settings.seasonalSwapFee,
    singleTireShipping: singleTireShipping ?? settings.singleTireShipping,
    freeShippingMinTires: freeShippingMinTires ?? settings.freeShippingMinTires,
    supplierLeadDays: supplierLeadDays ?? settings.supplierLeadDays,
    appointmentTimeSlots: appointmentTimeSlots ?? settings.appointmentTimeSlots,
    maxBookingsPerSlot: maxBookingsPerSlot ?? settings.maxBookingsPerSlot,
    closedWeekdays: closedWeekdays ?? settings.closedWeekdays,
    enableStripeCheckout: enableStripeCheckout ?? settings.enableStripeCheckout,
    enableAppointments: enableAppointments ?? settings.enableAppointments,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    const res = await updateSettings(val);
    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save settings.");
      return;
    }
    setSuccess("Website settings saved to PostgreSQL and applied live!");
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Website Settings
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure store identity, promo banners, mounting &amp; shipping fees, and booking rules.
        </p>
      </div>

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-emerald-800">
          {success}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Store Identity & Contact */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Store Identity &amp; Workshop Contact
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Shop Name
              </label>
              <input
                required
                type="text"
                value={val.shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Contact Email
              </label>
              <input
                required
                type="email"
                value={val.email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Phone Number
              </label>
              <input
                required
                type="text"
                value={val.phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Workshop Address
              </label>
              <input
                required
                type="text"
                value={val.address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Opening Hours
              </label>
              <input
                required
                type="text"
                value={val.openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>

          {/* Per Rim Size Montage Pricing */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Montage Pricing per Rim Size (€ / tire)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Applied automatically in Cart, Stripe Checkout, Tire Detail, and Workshop Appointments based on each tire&apos;s rim diameter.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {Object.keys(val.mountingFeesByRim)
                .sort((a, b) => Number(a) - Number(b))
                .map((rim) => (
                  <div
                    key={rim}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-800">
                        R{rim}&quot;
                      </span>
                      {Object.keys(val.mountingFeesByRim).length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = { ...val.mountingFeesByRim };
                            delete next[rim];
                            setMountingFeesByRim(next);
                          }}
                          className="text-[11px] font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
                          title={`Remove R${rim}`}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={val.mountingFeesByRim[rim]}
                      onChange={(e) =>
                        setMountingFeesByRim({
                          ...val.mountingFeesByRim,
                          [rim]: Number(e.target.value),
                        })
                      }
                      className="w-full h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-semibold"
                    />
                  </div>
                ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="number"
                min="10"
                max="30"
                placeholder="Rim e.g. 23"
                value={newRimSize}
                onChange={(e) => setNewRimSize(e.target.value)}
                className="w-28 h-9 rounded-xl border border-slate-300 px-3 text-xs"
              />
              <input
                type="number"
                step="0.5"
                min="0"
                placeholder="€ / tire"
                value={newRimFee}
                onChange={(e) => setNewRimFee(e.target.value)}
                className="w-28 h-9 rounded-xl border border-slate-300 px-3 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const rimNum = Math.round(Number(newRimSize));
                  const feeNum = Number(newRimFee);
                  if (rimNum >= 10 && rimNum <= 30 && Number.isFinite(feeNum) && feeNum >= 0) {
                    setMountingFeesByRim({
                      ...val.mountingFeesByRim,
                      [String(rimNum)]: feeNum,
                    });
                    setNewRimSize("");
                  }
                }}
                className="h-9 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
              >
                + Add Rim Size
              </button>
            </div>
          </div>
        </section>

        {/* Promo Banner & Language */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Top Promo Banner &amp; Language
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Promo Banner (English)
              </label>
              <input
                type="text"
                value={val.promoBannerEn}
                onChange={(e) => setPromoBannerEn(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Promo Banner (Dutch / Nederlands)
              </label>
              <input
                type="text"
                value={val.promoBannerNl}
                onChange={(e) => setPromoBannerNl(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Default Website Language
              </label>
              <select
                value={val.defaultLocale}
                onChange={(e) => setDefaultLocale(e.target.value as "en" | "nl")}
                className="h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                <option value="en">English (EN)</option>
                <option value="nl">Nederlands (NL)</option>
              </select>
            </div>
          </div>

          {/* Per Rim Size Montage Pricing */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Montage Pricing per Rim Size (€ / tire)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Applied automatically in Cart, Stripe Checkout, Tire Detail, and Workshop Appointments based on each tire&apos;s rim diameter.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {Object.keys(val.mountingFeesByRim)
                .sort((a, b) => Number(a) - Number(b))
                .map((rim) => (
                  <div
                    key={rim}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-800">
                        R{rim}&quot;
                      </span>
                      {Object.keys(val.mountingFeesByRim).length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = { ...val.mountingFeesByRim };
                            delete next[rim];
                            setMountingFeesByRim(next);
                          }}
                          className="text-[11px] font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
                          title={`Remove R${rim}`}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={val.mountingFeesByRim[rim]}
                      onChange={(e) =>
                        setMountingFeesByRim({
                          ...val.mountingFeesByRim,
                          [rim]: Number(e.target.value),
                        })
                      }
                      className="w-full h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-semibold"
                    />
                  </div>
                ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="number"
                min="10"
                max="30"
                placeholder="Rim e.g. 23"
                value={newRimSize}
                onChange={(e) => setNewRimSize(e.target.value)}
                className="w-28 h-9 rounded-xl border border-slate-300 px-3 text-xs"
              />
              <input
                type="number"
                step="0.5"
                min="0"
                placeholder="€ / tire"
                value={newRimFee}
                onChange={(e) => setNewRimFee(e.target.value)}
                className="w-28 h-9 rounded-xl border border-slate-300 px-3 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const rimNum = Math.round(Number(newRimSize));
                  const feeNum = Number(newRimFee);
                  if (rimNum >= 10 && rimNum <= 30 && Number.isFinite(feeNum) && feeNum >= 0) {
                    setMountingFeesByRim({
                      ...val.mountingFeesByRim,
                      [String(rimNum)]: feeNum,
                    });
                    setNewRimSize("");
                  }
                }}
                className="h-9 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
              >
                + Add Rim Size
              </button>
            </div>
          </div>
        </section>

        {/* Pricing, Mounting & Shipping */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Pricing, Mounting &amp; Shipping Fees
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Default / Fallback Mounting (€)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={val.mountingFeePerTire}
                onChange={(e) => setMountingFeePerTire(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                3D Alignment (€)
              </label>
              <input
                type="number"
                step="1"
                min="0"
                value={val.alignmentFee}
                onChange={(e) => setAlignmentFee(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Seasonal Swap / Tire (€)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={val.seasonalSwapFee}
                onChange={(e) => setSeasonalSwapFee(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Single-Tire Shipping (€)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={val.singleTireShipping}
                onChange={(e) => setSingleTireShipping(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Free Shipping Min. Tires
              </label>
              <input
                type="number"
                min="1"
                value={val.freeShippingMinTires}
                onChange={(e) => setFreeShippingMinTires(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Supplier Lead Time (Workdays)
              </label>
              <input
                type="number"
                min="1"
                max="14"
                value={val.supplierLeadDays}
                onChange={(e) => setSupplierLeadDays(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>

          {/* Per Rim Size Montage Pricing */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Montage Pricing per Rim Size (€ / tire)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Applied automatically in Cart, Stripe Checkout, Tire Detail, and Workshop Appointments based on each tire&apos;s rim diameter.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {Object.keys(val.mountingFeesByRim)
                .sort((a, b) => Number(a) - Number(b))
                .map((rim) => (
                  <div
                    key={rim}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-800">
                        R{rim}&quot;
                      </span>
                      {Object.keys(val.mountingFeesByRim).length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = { ...val.mountingFeesByRim };
                            delete next[rim];
                            setMountingFeesByRim(next);
                          }}
                          className="text-[11px] font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
                          title={`Remove R${rim}`}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={val.mountingFeesByRim[rim]}
                      onChange={(e) =>
                        setMountingFeesByRim({
                          ...val.mountingFeesByRim,
                          [rim]: Number(e.target.value),
                        })
                      }
                      className="w-full h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-semibold"
                    />
                  </div>
                ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="number"
                min="10"
                max="30"
                placeholder="Rim e.g. 23"
                value={newRimSize}
                onChange={(e) => setNewRimSize(e.target.value)}
                className="w-28 h-9 rounded-xl border border-slate-300 px-3 text-xs"
              />
              <input
                type="number"
                step="0.5"
                min="0"
                placeholder="€ / tire"
                value={newRimFee}
                onChange={(e) => setNewRimFee(e.target.value)}
                className="w-28 h-9 rounded-xl border border-slate-300 px-3 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const rimNum = Math.round(Number(newRimSize));
                  const feeNum = Number(newRimFee);
                  if (rimNum >= 10 && rimNum <= 30 && Number.isFinite(feeNum) && feeNum >= 0) {
                    setMountingFeesByRim({
                      ...val.mountingFeesByRim,
                      [String(rimNum)]: feeNum,
                    });
                    setNewRimSize("");
                  }
                }}
                className="h-9 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
              >
                + Add Rim Size
              </button>
            </div>
          </div>
        </section>

        {/* Webshop Features & Appointment Slots */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Workshop Appointment Slots &amp; Webshop Features
          </h2>

          {/* Appointment Slots Config */}
          <div className="space-y-4 pb-4 border-b border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Max Bookings per Time Slot (Workshop Bays)
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={val.maxBookingsPerSlot}
                  onChange={(e) => setMaxBookingsPerSlot(Number(e.target.value))}
                  className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Set to 1 so customers never double-book the same slot (increase if you have multiple bays).
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Closed Weekdays
                </label>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    { day: 1, label: "Mon" },
                    { day: 2, label: "Tue" },
                    { day: 3, label: "Wed" },
                    { day: 4, label: "Thu" },
                    { day: 5, label: "Fri" },
                    { day: 6, label: "Sat" },
                    { day: 0, label: "Sun" },
                  ].map((d) => {
                    const isClosed = val.closedWeekdays.includes(d.day);
                    return (
                      <button
                        key={d.day}
                        type="button"
                        onClick={() => {
                          const next = isClosed
                            ? val.closedWeekdays.filter((x) => x !== d.day)
                            : [...val.closedWeekdays, d.day].sort((a, b) => a - b);
                          setClosedWeekdays(next);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                          isClosed
                            ? "bg-red-50 border-red-200 text-red-700"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Available Appointment Time Slots (24h HH:MM)
              </label>
              <div className="flex flex-wrap gap-2 mb-2.5">
                {val.appointmentTimeSlots.map((slot) => (
                  <span
                    key={slot}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 font-mono text-xs font-bold"
                  >
                    {slot}
                    {val.appointmentTimeSlots.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setAppointmentTimeSlots(
                            val.appointmentTimeSlots.filter((s) => s !== slot)
                          )
                        }
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                        title={`Remove ${slot}`}
                      >
                        ✕
                      </button>
                    )}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={newTimeSlot}
                  onChange={(e) => setNewTimeSlot(e.target.value)}
                  className="h-9 rounded-xl border border-slate-300 px-3 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (/^\d{2}:\d{2}$/.test(newTimeSlot)) {
                      const next = Array.from(
                        new Set([...val.appointmentTimeSlots, newTimeSlot])
                      ).sort();
                      setAppointmentTimeSlots(next);
                      setNewTimeSlot("");
                    }
                  }}
                  className="h-9 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  + Add Time Slot
                </button>
              </div>
            </div>
          </div>
          <label className="flex items-center gap-3 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={val.enableStripeCheckout}
              onChange={(e) => setEnableStripeCheckout(e.target.checked)}
              className="w-4 h-4 accent-[#0066FF]"
            />
            Enable Stripe Online Checkout
          </label>
          <label className="flex items-center gap-3 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={val.enableAppointments}
              onChange={(e) => setEnableAppointments(e.target.checked)}
              className="w-4 h-4 accent-[#0066FF]"
            />
            Enable Workshop Appointment Booking
          </label>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="h-11 px-7 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
        >
          {saving ? "Saving Settings..." : "Save Website Settings"}
        </button>
      </form>
    </div>
  );
}
