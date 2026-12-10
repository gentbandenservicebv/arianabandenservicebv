"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useShop } from "./ShopProvider";
import { CheckIcon } from "./Icons";

interface VerifiedOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  total: number;
  status: string;
  fulfillment: string;
  items?: {
    id: string;
    brand: string;
    model: string;
    size: string;
    quantity: number;
    unitPrice: number;
  }[];
}

export function CheckoutSuccessClient() {
  const { clearCart } = useShop();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const sessionId = searchParams.get("session_id");

  const [order, setOrder] = useState<VerifiedOrder | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));

  useEffect(() => {
    clearCart();
    if (!orderId) return;
    const qs = new URLSearchParams({ orderId });
    if (sessionId) qs.set("session_id", sessionId);

    fetch(`/api/checkout/verify?${qs.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.order) {
          setOrder(data.order);
          if (data.order.status === "confirmed") {
            clearCart();
          }
        }
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, sessionId]);

  return (
    <div className="max-w-lg mx-auto my-14 bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center space-y-5 shadow-sm">
      <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
        <CheckIcon className="w-8 h-8" />
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
        Betaling Geslaagd!
      </h1>

      {loading ? (
        <p className="text-sm text-slate-500">Uw bestelling wordt gecontroleerd...</p>
      ) : order ? (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Bedankt, <strong>{order.customerName}</strong>! Uw bestelling{" "}
            <strong className="font-mono text-slate-900">{order.id}</strong> (€
            {order.total.toFixed(2)}) is nu{" "}
            <span className="uppercase font-bold text-emerald-700">{order.status}</span>.
          </p>
          <p className="text-xs text-slate-500">
            Een bevestigingsmail met uw PDF-factuur is verzonden naar{" "}
            <strong>{order.customerEmail}</strong>.
          </p>
          {order.items && order.items.length > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left space-y-2 text-xs">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span className="font-semibold text-slate-800">
                    {item.quantity}x {item.brand} {item.model} ({item.size})
                  </span>
                  <span className="font-bold text-slate-900">
                    €{(item.unitPrice * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-slate-600">
          Bedankt voor uw bestelling bij Ariana Bandenservice!
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {order && (
          <a
            href={`/api/orders/${order.id}/invoice${
              sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : ""
            }`}
            className="h-11 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center"
          >
            Factuur Downloaden (PDF)
          </a>
        )}
        <Link
          href="/account"
          className="h-11 px-6 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold inline-flex items-center"
        >
          Mijn Account
        </Link>
        <Link
          href="/tires"
          className="h-11 px-6 rounded-xl border border-slate-300 text-slate-800 text-sm font-bold inline-flex items-center hover:bg-slate-50"
        >
          Verder Winkelen
        </Link>
      </div>
    </div>
  );
}
