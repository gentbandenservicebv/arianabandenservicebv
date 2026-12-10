"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatTireSize } from "@/lib/tires";
import { getMountingFeeForRim } from "@/lib/settings";
import { COPY } from "@/lib/i18n";
import { useShop } from "./ShopProvider";
import { TireGraphic, TruckIcon, WrenchIcon } from "./Icons";

export function CheckoutClient() {
  const { locale, settings, cart, currentUser } = useShop();
  const t = COPY[locale];
  const searchParams = useSearchParams();
  const cancelled = searchParams.get("cancelled") === "1";
  const initialMounting = searchParams.get("mounting") !== "0";

  const [fulfillment, setFulfillment] = useState<"workshop" | "delivery">(
    initialMounting ? "workshop" : "delivery"
  );
  const [customerNameInput, setCustomerNameInput] = useState<string | null>(null);
  const [customerEmailInput, setCustomerEmailInput] = useState<string | null>(null);
  const [customerPhoneInput, setCustomerPhoneInput] = useState<string | null>(null);
  const [licensePlateInput, setLicensePlateInput] = useState<string | null>(null);
  const [preferredDate, setPreferredDate] = useState("2026-12-12");
  const [address, setAddress] = useState("");
  const [postalCity, setPostalCity] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const customerName = customerNameInput ?? currentUser?.name ?? "";
  const customerEmail = customerEmailInput ?? currentUser?.email ?? "";
  const customerPhone = customerPhoneInput ?? currentUser?.phone ?? "";
  const licensePlate = licensePlateInput ?? currentUser?.licensePlate ?? "";

  const totalTires = cart.reduce((acc, item) => acc + item.quantity, 0);
  const tiresSubtotal = cart.reduce(
    (acc, item) => acc + item.tire.price * item.quantity,
    0
  );
  const mountingTotal =
    fulfillment === "workshop"
      ? cart.reduce(
          (acc, item) =>
            acc +
            getMountingFeeForRim(settings, item.tire.rimDiameter) * item.quantity,
          0
        )
      : 0;
  const shippingFee =
    fulfillment === "workshop" ||
    totalTires === 0 ||
    totalTires >= settings.freeShippingMinTires
      ? 0
      : settings.singleTireShipping;
  const grandTotal = tiresSubtotal + mountingTotal + shippingFee;

  const handleStripeCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map(({ tire, quantity }) => ({
            tireId: tire.id,
            quantity,
          })),
          fulfillment,
          customerName,
          customerEmail,
          customerPhone,
          licensePlate,
          preferredDate,
          address,
          postalCity,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not start Stripe checkout.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError("Stripe did not return a checkout URL.");
      }
    } catch {
      setError("Network error while starting checkout.");
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto my-14 bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-900">
          {t.cart.emptyTitle}
        </h1>
        <p className="text-sm text-slate-500">{t.cart.emptyDesc}</p>
        <Link
          href="/tires"
          className="inline-flex items-center px-6 h-11 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold"
        >
          {locale === "en" ? "Browse Tires" : "Bekijk Banden"}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6 space-y-6">
      <div>
        <Link href="/tires" className="text-xs font-bold text-[#0066FF] hover:underline">
          ← {t.cart.continueShopping}
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
          {t.checkout.title}
        </h1>
      </div>

      {cancelled && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm font-semibold text-amber-800">
          {locale === "en"
            ? "Stripe payment was cancelled. You can review your details and try again."
            : "Stripe-betaling is geannuleerd. U kunt uw gegevens controleren en opnieuw proberen."}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Customer & Fulfillment Form */}
        <form
          onSubmit={handleStripeCheckout}
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6"
        >
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              {t.checkout.fulfillment}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFulfillment("workshop")}
                className={`p-4 rounded-xl border text-left flex items-start gap-3 cursor-pointer ${
                  fulfillment === "workshop"
                    ? "border-[#0066FF] bg-blue-50/60 ring-2 ring-[#0066FF]/15"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <WrenchIcon className="w-5 h-5 text-[#0066FF] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {t.checkout.pickupMount}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {t.checkout.pickupMountDesc} (+€17.50 / tire)
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFulfillment("delivery")}
                className={`p-4 rounded-xl border text-left flex items-start gap-3 cursor-pointer ${
                  fulfillment === "delivery"
                    ? "border-[#0066FF] bg-blue-50/60 ring-2 ring-[#0066FF]/15"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <TruckIcon className="w-5 h-5 text-[#0066FF] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {t.checkout.homeDelivery}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {t.checkout.homeDeliveryDesc}
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.checkout.name} *
              </label>
              <input
                required
                type="text"
                value={customerName}
                onChange={(e) => setCustomerNameInput(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.checkout.email} *
              </label>
              <input
                required
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmailInput(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.checkout.phone} *
              </label>
              <input
                required
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhoneInput(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.checkout.plate}
              </label>
              <input
                type="text"
                value={licensePlate}
                onChange={(e) => setLicensePlateInput(e.target.value.toUpperCase())}
                placeholder="AB-123-C"
                className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm font-mono uppercase focus:border-[#0066FF] focus:outline-none"
              />
            </div>
          </div>

          {fulfillment === "workshop" ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.checkout.preferredDate} *
              </label>
              <input
                required
                type="date"
                min="2026-12-09"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.checkout.address} *
                </label>
                <input
                  required
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.checkout.postalCity} *
                </label>
                <input
                  required
                  type="text"
                  value={postalCity}
                  onChange={(e) => setPostalCity(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white font-bold text-base shadow-md shadow-[#0066FF]/20 cursor-pointer transition-colors"
          >
            {submitting
              ? locale === "en"
                ? "Redirecting to Stripe..."
                : "Doorsturen naar Stripe..."
              : locale === "en"
                ? `Pay €${grandTotal.toFixed(2)} with Stripe`
                : `Betaal €${grandTotal.toFixed(2)} met Stripe`}
          </button>
          <p className="text-[11px] text-center text-slate-500">
            Secure payment powered by Stripe (Card, Bancontact, iDEAL).
          </p>
        </form>

        {/* Right: Order Summary with Tire Images */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            {locale === "en" ? "Order Summary" : "Overzicht Bestelling"} ({totalTires})
          </h2>

          <div className="space-y-3">
            {cart.map(({ tire, quantity }) => {
              const imgSrc = tire.images?.[0] || tire.imageUrl;
              return (
                <div
                  key={tire.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                    {imgSrc ? (
                      <Image
                        src={imgSrc}
                        alt={`${tire.brand} ${tire.model}`}
                        width={56}
                        height={56}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <TireGraphic className="w-10 h-10" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[#0066FF] uppercase">
                      {tire.brand}
                    </div>
                    <div className="font-bold text-sm text-slate-900 truncate">
                      {tire.model}
                    </div>
                    <div className="font-mono text-xs text-slate-500">
                      {quantity}x {formatTireSize(tire)}
                    </div>
                  </div>
                  <div className="font-bold text-sm text-slate-900 shrink-0">
                    €{(tire.price * quantity).toFixed(2)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>{t.cart.subtotal}</span>
              <span>€{tiresSubtotal.toFixed(2)}</span>
            </div>
            {mountingTotal > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>{t.cart.mountingTotal}</span>
                <span>€{mountingTotal.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>{t.cart.shipping}</span>
              <span>{shippingFee === 0 ? "€0.00" : `€${shippingFee.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-slate-900 pt-2 border-t border-slate-200">
              <span>{t.cart.total}</span>
              <span>€{grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
