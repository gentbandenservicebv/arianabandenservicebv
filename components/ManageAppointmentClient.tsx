"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useShop } from "./ShopProvider";

interface AppointmentDetail {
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

interface SlotAvailability {
  time: string;
  available: boolean;
}

export function ManageAppointmentClient({ id }: { id: string }) {
  const { locale, settings } = useShop();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [appointment, setAppointment] = useState<AppointmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [appointmentDate, setAppointmentDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("10:30");
  const [slotAvailability, setSlotAvailability] = useState<SlotAvailability[]>([]);
  const [isClosedDay, setIsClosedDay] = useState(false);
  const [licensePlate, setLicensePlate] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!appointmentDate) return;
    let active = true;
    fetch(
      `/api/appointments/availability?date=${encodeURIComponent(
        appointmentDate
      )}&excludeId=${encodeURIComponent(id)}`,
      { cache: "no-store" }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setIsClosedDay(Boolean(data.isClosedDay));
        if (Array.isArray(data.slots)) setSlotAvailability(data.slots);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [appointmentDate, id]);

  useEffect(() => {
    const qs = token ? `?token=${encodeURIComponent(token)}` : "";
    fetch(`/api/appointments/${id}/manage${qs}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Unable to load appointment.");
          return;
        }
        setAppointment(data.appointment);
        setAppointmentDate(data.appointment.appointmentDate);
        setTimeSlot(data.appointment.timeSlot);
        setLicensePlate(data.appointment.licensePlate || "");
        setNotes(data.appointment.notes || "");
      })
      .catch(() => setError("Network error while loading appointment."))
      .finally(() => setLoading(false));
  }, [id, token]);

  const handlePatch = async (action: "update" | "cancel" | "rebook") => {
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const res = await fetch(`/api/appointments/${id}/manage`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          appointmentDate,
          timeSlot,
          licensePlate,
          notes,
          action,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update appointment.");
        return;
      }
      setAppointment(data.appointment);
      setMessage(
        action === "cancel"
          ? locale === "en"
            ? "Appointment cancelled. A confirmation email has been sent."
            : "Afspraak geannuleerd. Een bevestigingsmail is verzonden."
          : locale === "en"
            ? "Appointment updated! We sent an updated confirmation email."
            : "Afspraak bijgewerkt! We hebben een bijgewerkte bevestigingsmail gestuurd."
      );
    } catch {
      setError("Network error while updating appointment.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center text-sm text-slate-500">
        Loading appointment...
      </div>
    );
  }

  if (error && !appointment) {
    return (
      <div className="max-w-lg mx-auto my-14 bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <h1 className="text-xl font-extrabold text-slate-900">Appointment Access</h1>
        <p className="text-sm text-red-600 font-semibold">{error}</p>
        <div className="flex justify-center gap-3">
          <Link
            href="/login"
            className="px-5 h-10 rounded-xl bg-[#0066FF] text-white text-sm font-bold inline-flex items-center"
          >
            Sign In
          </Link>
          <Link
            href="/tires"
            className="px-5 h-10 rounded-xl border border-slate-300 text-slate-800 text-sm font-bold inline-flex items-center"
          >
            Browse Tires
          </Link>
        </div>
      </div>
    );
  }

  if (!appointment) return null;

  const isCancelled = appointment.status === "cancelled";

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
            MANAGE WORKSHOP APPOINTMENT
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {appointment.id}
          </h1>
        </div>
        <span
          className={`px-3.5 py-1 rounded-full text-xs font-extrabold uppercase ${
            isCancelled
              ? "bg-red-50 text-red-700 border border-red-200"
              : "bg-blue-50 text-[#0066FF] border border-blue-200"
          }`}
        >
          {appointment.status.replace("_", " ")}
        </span>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* Tire & Customer Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs text-slate-500">Tire & Service</div>
            <div className="font-bold text-slate-900">
              {appointment.quantity}x {appointment.tireBrand} {appointment.tireModel} (
              {appointment.tireSize})
            </div>
            <div className="text-xs text-slate-600 capitalize">
              {appointment.tireCondition} • {appointment.serviceType.replace("_", " ")}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">Estimated Total</div>
            <div className="text-xl font-extrabold text-slate-900">
              €{appointment.estimatedTotal.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Update Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <h2 className="text-lg font-extrabold text-slate-900">
          {locale === "en"
            ? "Reschedule or Update Details"
            : "Datum Wijzigen of Gegevens Aanpassen"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Date
            </label>
            <input
              type="date"
              min="2026-12-09"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Time Slot
            </label>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm font-mono font-bold"
            >
              {(slotAvailability.length > 0
                ? slotAvailability
                : settings.appointmentTimeSlots.map((time) => ({
                    time,
                    available: true,
                  }))
              ).map((slot) => (
                <option
                  key={slot.time}
                  value={slot.time}
                  disabled={!slot.available}
                >
                  {slot.time} {!slot.available ? "(Full)" : ""}
                </option>
              ))}
            </select>
            {isClosedDay && (
              <p className="text-xs font-semibold text-red-600 mt-1">
                Workshop is closed on this day. Please choose another date.
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            License Plate
          </label>
          <input
            type="text"
            value={licensePlate}
            onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
            placeholder="AB-123-C"
            className="w-full h-11 rounded-xl border border-slate-300 px-3 text-sm font-mono uppercase"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Workshop Notes
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-slate-300 p-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {isCancelled ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => handlePatch("rebook")}
              className="h-11 px-6 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-sm cursor-pointer"
            >
              {saving ? "Saving..." : "Rebook Appointment"}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={() => handlePatch("update")}
                className="h-11 px-6 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handlePatch("cancel")}
                className="h-11 px-5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-sm cursor-pointer"
              >
                Cancel Appointment
              </button>
            </>
          )}
        </div>
      </div>

      {/* Workshop Contact */}
      <div className="bg-[#0B1220] text-slate-300 rounded-2xl p-6 text-xs sm:text-sm space-y-1">
        <div className="text-white font-extrabold text-base">Ariana Bandenservice</div>
        <div>Provinciebaan 192, 8880 Ledegem</div>
        <div>Tel: +32 467 66 21 97 • Mon–Fri 08:30–18:00, Sat 09:00–16:00</div>
      </div>
    </div>
  );
}
