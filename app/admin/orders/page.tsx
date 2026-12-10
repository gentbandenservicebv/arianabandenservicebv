"use client";

import React, { useEffect, useState } from "react";

interface DbOrderItem {
  id: string;
  tireId: string;
  brand: string;
  model: string;
  size: string;
  condition: string;
  quantity: number;
  unitPrice: number;
}

interface DbOrder {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  licensePlate: string | null;
  fulfillment: string;
  preferredDate: string | null;
  address: string | null;
  postalCity: string | null;
  mountingTotal: number;
  shippingFee: number;
  total: number;
  status: string;
  items: DbOrderItem[];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/orders", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { orders: [] }))
      .then((data) => {
        if (active && Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStatusChange = async (orderId: string, nextStatus: string) => {
    setError("");
    setStatusMessage("");
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Failed to update order status.");
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? data.order : o))
    );
    setStatusMessage(
      `Order ${orderId} updated to "${nextStatus.replace(/_/g, " ")}" and notification email sent.`
    );
  };

  return (
    <div className="max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Webshop Orders ({orders.length})
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Track live PostgreSQL orders, download PDF invoices, and notify customers automatically when status changes.
        </p>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          {statusMessage}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No orders found yet.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-3.5 px-4">Order</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Fulfillment</th>
                <th className="py-3.5 px-4">Items</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <div className="font-mono font-bold text-slate-900">
                      {order.id}
                    </div>
                    <div className="text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">
                      {order.customerName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {order.customerEmail}
                    </div>
                    {order.licensePlate && (
                      <div className="font-mono text-xs text-slate-700 mt-0.5">
                        Plate: {order.licensePlate}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700">
                    {order.fulfillment === "workshop" ? (
                      <div>
                        <span className="font-bold text-[#0066FF]">
                          Workshop Mount
                        </span>
                        {order.preferredDate && (
                          <div>Date: {order.preferredDate}</div>
                        )}
                      </div>
                    ) : (
                      <div>
                        <span className="font-bold text-slate-900">
                          Delivery
                        </span>
                        <div>{order.address}</div>
                        <div>{order.postalCity}</div>
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700 space-y-1">
                    {order.items.map((item) => (
                      <div key={item.id}>
                        {item.quantity}x {item.brand} {item.model} ({item.size})
                      </div>
                    ))}
                  </td>
                  <td className="py-3.5 px-4 font-extrabold text-slate-900">
                    €{order.total.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      aria-label={`Order status for ${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                      className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-slate-800"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="ready_for_pickup">Ready for Pickup</option>
                      <option value="shipped">Shipped</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <a
                      href={`/api/orders/${order.id}/invoice`}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 inline-block"
                    >
                      PDF
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
