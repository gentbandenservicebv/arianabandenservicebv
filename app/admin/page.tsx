"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatTireSize } from "@/lib/tires";
import { useShop } from "@/components/ShopProvider";

interface AppointmentSummary {
  id: string;
  customerName: string;
  tireBrand: string;
  tireModel: string;
  tireSize: string;
  quantity: number;
  appointmentDate: string;
  timeSlot: string;
  status: string;
}

export default function AdminOverviewPage() {
  const { tires, orders } = useShop();
  const [appointments, setAppointments] = useState<AppointmentSummary[]>([]);
  const [userCount, setUserCount] = useState<number>(0);

  useEffect(() => {
    fetch("/api/appointments")
      .then((res) => (res.ok ? res.json() : { appointments: [] }))
      .then((data) => {
        if (Array.isArray(data.appointments)) setAppointments(data.appointments);
      })
      .catch(() => {});

    fetch("/api/admin/users")
      .then((res) => (res.ok ? res.json() : { users: [] }))
      .then((data) => {
        if (Array.isArray(data.users)) setUserCount(data.users.length);
      })
      .catch(() => {});
  }, []);

  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  const pendingAppointments = appointments.filter((a) => a.status === "pending").length;
  const newCount = tires.filter((t) => t.condition === "new").length;
  const usedCount = tires.filter((t) => t.condition === "used").length;
  const lowStockTires = tires.filter((t) => t.stock <= 4);

  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Dashboard Overview
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Live summary of workshop appointments, tire inventory, webshop orders, and users.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Link
          href="/admin/appointments"
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#0066FF]/50 transition-colors"
        >
          <div className="text-xs font-semibold text-slate-500">Appointments</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {appointments.length}
          </div>
          {pendingAppointments > 0 && (
            <div className="text-xs font-bold text-[#0066FF] mt-1">
              {pendingAppointments} pending
            </div>
          )}
        </Link>

        <Link
          href="/admin/orders"
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#0066FF]/50 transition-colors"
        >
          <div className="text-xs font-semibold text-slate-500">Orders Revenue</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            €{totalRevenue.toFixed(0)}
          </div>
          <div className="text-xs text-slate-500 mt-1">{orders.length} total orders</div>
        </Link>

        <Link
          href="/admin/inventory"
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#0066FF]/50 transition-colors"
        >
          <div className="text-xs font-semibold text-slate-500">Tire Catalog</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {tires.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {newCount} new • {usedCount} used
          </div>
        </Link>

        <Link
          href="/admin/inventory"
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-amber-400 transition-colors"
        >
          <div className="text-xs font-semibold text-slate-500">Low Stock (≤ 4)</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
            {lowStockTires.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">SKUs need restock</div>
        </Link>

        <Link
          href="/admin/users"
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#0066FF]/50 transition-colors col-span-2 lg:col-span-1"
        >
          <div className="text-xs font-semibold text-slate-500">Registered Users</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {userCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Better Auth + Postgres</div>
        </Link>
      </div>

      {/* Two-Column Overview Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              Recent Appointments
            </h2>
            <Link
              href="/admin/appointments"
              className="text-xs font-bold text-[#0066FF] hover:underline"
            >
              Manage all →
            </Link>
          </div>

          {appointments.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No appointments booked yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {appointments.slice(0, 5).map((apt) => (
                <div
                  key={apt.id}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {apt.customerName}{" "}
                      <span className="font-mono text-xs text-slate-400">({apt.id})</span>
                    </div>
                    <div className="text-xs text-slate-600">
                      {apt.quantity}x {apt.tireBrand} {apt.tireModel} ({apt.tireSize})
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-bold text-slate-900">
                      {apt.appointmentDate} • {apt.timeSlot}
                    </div>
                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-50 text-[#0066FF]">
                      {apt.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Low Stock Alerts */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Low Stock Alerts</h2>
            <Link
              href="/admin/inventory"
              className="text-xs font-bold text-[#0066FF] hover:underline"
            >
              Manage inventory →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {lowStockTires.slice(0, 5).map((tire) => (
              <div
                key={tire.id}
                className="py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {tire.brand} {tire.model}
                  </div>
                  <div className="text-xs text-slate-500">
                    {formatTireSize(tire)} • {tire.condition.toUpperCase()}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-mono text-xs font-bold">
                  {tire.stock} left
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
