"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatTireSize, type Tire } from "@/lib/tires";
import { getMountingFeeForRim } from "@/lib/settings";
import { COPY, type Locale } from "@/lib/i18n";
import { CloseIcon, TireGraphic } from "./Icons";

export interface CartItem {
  tire: Tire;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  locale: Locale;
  items: CartItem[];
  mountingFeePerTire: number;
  mountingFeesByRim: Record<string, number>;
  singleTireShipping: number;
  freeShippingMinTires: number;
  onClose: () => void;
  onUpdateQty: (tireId: string, qty: number) => void;
  onRemove: (tireId: string) => void;
}

export function CartDrawer({
  open,
  locale,
  items,
  mountingFeePerTire,
  mountingFeesByRim,
  singleTireShipping,
  freeShippingMinTires,
  onClose,
  onUpdateQty,
  onRemove,
}: CartDrawerProps) {
  const t = COPY[locale];
  const [withMounting, setWithMounting] = useState(true);

  if (!open) return null;

  const totalTires = items.reduce((acc, item) => acc + item.quantity, 0);
  const tiresSubtotal = items.reduce((acc, item) => acc + item.tire.price * item.quantity, 0);
  const mountingTotal = withMounting
    ? items.reduce(
        (acc, item) =>
          acc +
          getMountingFeeForRim(
            { mountingFeePerTire, mountingFeesByRim },
            item.tire.rimDiameter
          ) *
            item.quantity,
        0
      )
    : 0;
  const shippingFee =
    withMounting || totalTires === 0 || totalTires >= freeShippingMinTires
      ? 0
      : singleTireShipping;
  const grandTotal = tiresSubtotal + mountingTotal + shippingFee;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {t.cart.title} ({totalTires})
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
            aria-label={t.modal.close}
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="text-base font-semibold text-slate-900">{t.cart.emptyTitle}</div>
              <p className="text-sm text-slate-500 max-w-xs mx-auto">{t.cart.emptyDesc}</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-5 h-10 rounded-xl bg-[#0066FF] text-white text-sm font-semibold cursor-pointer"
              >
                {t.cart.continueShopping}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map(({ tire, quantity }) => {
                const imgSrc = tire.images?.[0] || tire.imageUrl;
                return (
                  <div
                    key={tire.id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex gap-3 items-start"
                  >
                    {/* Tire Image Thumbnail */}
                    <Link
                      href={`/tires/${tire.id}`}
                      onClick={onClose}
                      className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0"
                    >
                      {imgSrc ? (
                        <Image
                          src={imgSrc}
                          alt={`${tire.brand} ${tire.model}`}
                          width={64}
                          height={64}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <TireGraphic className="w-12 h-12" />
                      )}
                    </Link>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold uppercase text-[#0066FF]">
                            {tire.brand} • {t.conditions[tire.condition]}
                          </div>
                          <Link
                            href={`/tires/${tire.id}`}
                            onClick={onClose}
                            className="font-bold text-sm text-slate-900 hover:text-[#0066FF] truncate block"
                          >
                            {tire.model}
                          </Link>
                          <div className="font-mono text-xs text-slate-600">
                            {formatTireSize(tire)} {tire.loadIndex}
                            {tire.speedIndex} • {tire.treadDepthMm.toFixed(1)}mm
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(tire.id)}
                          className="text-xs text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                          aria-label="Remove item"
                        >
                          <CloseIcon className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(tire.id, Math.max(1, quantity - 1))}
                            className="w-8 h-8 font-bold text-slate-700 hover:bg-slate-100 rounded-l-lg cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(tire.id, Math.min(tire.stock, quantity + 1))}
                            className="w-8 h-8 font-bold text-slate-700 hover:bg-slate-100 rounded-r-lg cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <div className="font-bold text-slate-900">
                          €{(tire.price * quantity).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Mounting Option */}
              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-blue-200 bg-blue-50/60 cursor-pointer">
                <input
                  type="checkbox"
                  checked={withMounting}
                  onChange={(e) => setWithMounting(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#0066FF]"
                />
                <div className="text-xs">
                  <div className="font-bold text-slate-900">
                    {locale === "en"
                      ? "Add workshop mounting & balancing"
                      : "Montage & balanceren bijboeken"}
                    {totalTires > 0 && (
                      <span className="text-[#0066FF] ml-1">
                        (+€
                        {items
                          .reduce(
                            (acc, item) =>
                              acc +
                              getMountingFeeForRim(
                                { mountingFeePerTire, mountingFeesByRim },
                                item.tire.rimDiameter
                              ) *
                                item.quantity,
                            0
                          )
                          .toFixed(2)}
                        )
                      </span>
                    )}
                  </div>
                  <div className="text-slate-600 mt-0.5">{t.cart.mountingDesc}</div>
                </div>
              </label>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && (
          <div className="border-t border-slate-200 p-5 bg-slate-50 space-y-3">
            <div className="space-y-1.5 text-sm">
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
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                <span>{t.cart.total}</span>
                <span>€{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <Link
              href={`/checkout?mounting=${withMounting ? "1" : "0"}`}
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white font-semibold text-sm inline-flex items-center justify-center transition-colors"
            >
              {t.cart.checkoutBtn}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
