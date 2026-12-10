"use client";

import React, { useEffect, useState } from "react";

interface AppointmentRow {
  id: string;
  tireId: string;
  tireBrand: string;
  tireModel: string;
  tireSize: string;
  tireCondition: string;
  quantity: number;
  serviceType: string;
  appointmentDate: string;
  timeSlot: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  licensePlate: string | null;
  carModel: string | null;
  notes: string | null;
  estimatedTotal: number;
  status: string;
}

const TIME_SLOTS = ["09:00", "10:30", "12:00", "13:30", "15:00", "16:30"] as const;

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    fetch("/api/appointments")
      .then((res) => (res.ok ? res.json() : { appointments: [] }))
      .then((data) => {
        if (Array.isArray(data.appointments)) setAppointments(data.appointments);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = appointments.filter((apt) => {
    if (statusFilter !== "all" && apt.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const match =
        apt.id.toLowerCase().includes(q) ||
        apt.customerName.toLowerCase().includes(q) ||
        apt.customerEmail.toLowerCase().includes(q) ||
        (apt.licensePlate || "").toLowerCase().includes(q) ||
        apt.tireBrand.toLowerCase().includes(q) ||
        apt.tireModel.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const handleUpdate = async (
    id: string,
    patch: { status?: string; appointmentDate?: string; timeSlot?: string }
  ) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = await res.json();
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? data.appointment : a))
      );
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/appointments/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAppointments((prev) => prev.filter((a) => a.id !== id));
    }
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Workshop Appointments
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Reschedule dates & time slots, update service status, or remove cancelled bookings.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            ["all", "pending", "confirmed", "in_progress", "completed", "cancelled"] as const
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                statusFilter === st
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>

        <input
          type="search"
          placeholder="Search plate, customer, tire, APT-..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-10 w-full sm:w-72 rounded-xl border border-slate-200 bg-white px-3.5 text-xs focus:border-[#0066FF] focus:outline-none"
        />
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading appointments...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No appointments found matching your filter.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-3.5 px-4">Ref</th>
                <th className="py-3.5 px-4">Customer & Vehicle</th>
                <th className="py-3.5 px-4">Tire & Service</th>
                <th className="py-3.5 px-4">Schedule</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((apt) => (
                <tr key={apt.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-mono font-bold text-xs text-slate-900">
                    {apt.id}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{apt.customerName}</div>
                    <div className="text-xs text-slate-500">
                      {apt.customerPhone} • {apt.customerEmail}
                    </div>
                    {(apt.licensePlate || apt.carModel) && (
                      <div className="text-xs font-mono text-slate-700 mt-0.5">
                        {apt.licensePlate || ""} {apt.carModel ? `(${apt.carModel})` : ""}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-xs text-slate-900">
                      {apt.quantity}x {apt.tireBrand} {apt.tireModel} ({apt.tireSize})
                    </div>
                    <div className="text-xs text-slate-500 capitalize">
                      {apt.tireCondition} • {apt.serviceType.replace("_", " ")}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="date"
                        aria-label={`Date for ${apt.id}`}
                        value={apt.appointmentDate}
                        onChange={(e) =>
                          handleUpdate(apt.id, { appointmentDate: e.target.value })
                        }
                        className="h-8 rounded-lg border border-slate-200 px-2 text-xs font-semibold"
                      />
                      <select
                        aria-label={`Time slot for ${apt.id}`}
                        value={apt.timeSlot}
                        onChange={(e) =>
                          handleUpdate(apt.id, { timeSlot: e.target.value })
                        }
                        className="h-8 rounded-lg border border-slate-200 px-1.5 text-xs font-mono font-bold"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-extrabold text-slate-900">
                    €{apt.estimatedTotal.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      aria-label={`Status for ${apt.id}`}
                      value={apt.status}
                      onChange={(e) => handleUpdate(apt.id, { status: e.target.value })}
                      className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-slate-800"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(apt.id)}
                      className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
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
