"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatTireSize, type Tire } from "@/lib/tires";
import { getEarliestAppointmentDate } from "@/lib/availability";
import { getMountingFeeForRim } from "@/lib/settings";
import { useSession } from "@/lib/auth-client";
import { useShop } from "./ShopProvider";
import { CheckIcon, TireGraphic, WrenchIcon } from "./Icons";

type ServiceType = "mounting" | "mounting_alignment" | "seasonal_swap";

interface SlotAvailability {
  time: string;
  booked: number;
  remaining: number;
  available: boolean;
}

const SERVICE_TEMPLATES: {
  id: ServiceType;
  labelEn: string;
  labelNl: string;
  descEn: string;
  descNl: string;
}[] = [
    {
      id: "mounting",
      labelEn: "Mounting & Digital Balancing",
      labelNl: "Monteren & Digitaal Balanceren",
      descEn: "New rubber valve, precision mounting, and wheel balancing.",
      descNl: "Nieuw ventiel, nauwkeurige montage en balanceren.",
    },
    {
      id: "mounting_alignment",
      labelEn: "Mounting + 3D Wheel Alignment",
      labelNl: "Montage + 3D Uitlijnen",
      descEn: "Full mounting & balancing plus 3D alignment for even tire wear.",
      descNl: "Volledige montage & balanceren plus 3D-uitlijning.",
    },
    {
      id: "seasonal_swap",
      labelEn: "Seasonal Swap & TPMS Check",
      labelNl: "Seizoenswissel & TPMS Controle",
      descEn: "Swap tires on existing rims with valve & pressure sensor check.",
      descNl: "Bandenwissel op bestaande velgen met ventiel- en TPMS-check.",
    },
  ];

export function AppointmentWizard({ tire }: { tire: Tire }) {
  const { locale, settings, tires, currentUser } = useShop();
  const { data: session } = useSession();

  const liveTire = tires.find((item) => item.id === tire.id) ?? tire;
  const mountingFeeForTire = getMountingFeeForRim(settings, liveTire.rimDiameter);
  const SERVICE_OPTIONS = SERVICE_TEMPLATES.map((tpl) => ({
    ...tpl,
    perTire:
      tpl.id === "seasonal_swap" ? settings.seasonalSwapFee : mountingFeeForTire,
    flatFee: tpl.id === "mounting_alignment" ? settings.alignmentFee : 0,
  }));
  const tireImage = liveTire.images?.[0] || liveTire.imageUrl;
  const isWorkshopStock = liveTire.inStockWorkshop ?? true;

  const [minDate, setMinDate] = useState<string>(() =>
    getEarliestAppointmentDate(
      isWorkshopStock,
      new Date("2026-12-09T12:00:00"),
      settings.supplierLeadDays,
      settings.closedWeekdays
    )
  );
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [quantity, setQuantity] = useState<number>(Math.min(4, liveTire.stock));
  const [serviceType, setServiceType] = useState<ServiceType>("mounting");
  const [appointmentDate, setAppointmentDate] = useState<string>(minDate);
  const [timeSlot, setTimeSlot] = useState<string>(
    settings.appointmentTimeSlots[0] || "09:00"
  );
  const [slotAvailability, setSlotAvailability] = useState<SlotAvailability[]>([]);
  const [isClosedDay, setIsClosedDay] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextMin = getEarliestAppointmentDate(
        isWorkshopStock,
        new Date(),
        settings.supplierLeadDays,
        settings.closedWeekdays
      );
      setMinDate(nextMin);
      setAppointmentDate((prev) => (prev < nextMin ? nextMin : prev));
    }, 0);
    return () => clearTimeout(timer);
  }, [isWorkshopStock, settings.supplierLeadDays, settings.closedWeekdays]);

  useEffect(() => {
    if (!appointmentDate) return;
    let active = true;
    const timer = setTimeout(() => {
      setLoadingSlots(true);
      fetch(`/api/appointments/availability?date=${encodeURIComponent(appointmentDate)}`, {
        cache: "no-store",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data) return;
          const fetchedSlots: SlotAvailability[] = Array.isArray(data.slots)
            ? data.slots
            : [];
          setIsClosedDay(Boolean(data.isClosedDay));
          setSlotAvailability(fetchedSlots);
          setTimeSlot((prev) => {
            const currentMatch = fetchedSlots.find((s) => s.time === prev);
            if (currentMatch?.available) return prev;
            const firstFree = fetchedSlots.find((s) => s.available);
            return firstFree ? firstFree.time : "";
          });
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoadingSlots(false);
        });
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [appointmentDate]);

  const [customerNameInput, setCustomerNameInput] = useState<string | null>(null);
  const [customerEmailInput, setCustomerEmailInput] = useState<string | null>(null);
  const [customerPhoneInput, setCustomerPhoneInput] = useState<string | null>(null);
  const [licensePlateInput, setLicensePlateInput] = useState<string | null>(null);
  const [carModel, setCarModel] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const [confirmedToken, setConfirmedToken] = useState<string | null>(null);

  const customerName = customerNameInput ?? currentUser?.name ?? "";
  const customerEmail = customerEmailInput ?? currentUser?.email ?? "";
  const customerPhone = customerPhoneInput ?? currentUser?.phone ?? "";
  const licensePlate = licensePlateInput ?? currentUser?.licensePlate ?? "";

  const isAccountVerified =
    Boolean(session?.user?.emailVerified) &&
    session?.user?.email?.toLowerCase() === customerEmail.trim().toLowerCase();

  const selectedService =
    SERVICE_OPTIONS.find((s) => s.id === serviceType) ?? SERVICE_OPTIONS[0];
  const tiresTotal = tire.price * quantity;
  const serviceTotal = selectedService.perTire * quantity + selectedService.flatFee;
  const estimatedTotal = tiresTotal + serviceTotal;

  const stepsMeta =
    locale === "en"
      ? [
        { num: 1, title: "Tire & Service" },
        { num: 2, title: "Date & Time" },
        { num: 3, title: "Vehicle & Contact" },
        { num: 4, title: "Confirm" },
      ]
      : [
        { num: 1, title: "Band & Service" },
        { num: 2, title: "Datum & Tijd" },
        { num: 3, title: "Voertuig & Gegevens" },
        { num: 4, title: "Bevestigen" },
      ];

  const handleSendOtp = async () => {
    setError("");
    setSendingOtp(true);
    try {
      const res = await fetch("/api/appointments/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: customerEmail.trim().toLowerCase(),
          customerName: customerName.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send verification code.");
        return;
      }
      setOtpSent(true);
    } catch {
      setError("Network error while sending verification code.");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleConfirm = async () => {
    if (!isAccountVerified && verificationCode.trim().length !== 6) {
      setError(
        locale === "en"
          ? "Please enter the 6-digit verification code sent to your email."
          : "Voer de 6-cijferige verificatiecode uit uw e-mail in."
      );
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tireId: tire.id,
          tireBrand: tire.brand,
          tireModel: tire.model,
          tireSize: formatTireSize(tire),
          tireCondition: tire.condition,
          quantity,
          serviceType,
          appointmentDate,
          timeSlot,
          customerName,
          customerEmail,
          customerPhone,
          licensePlate,
          carModel,
          notes,
          estimatedTotal,
          verificationCode: isAccountVerified ? undefined : verificationCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not book appointment.");
        return;
      }
      setConfirmedId(data.appointment.id);
      setConfirmedToken(data.appointment.manageToken ?? null);
    } catch {
      setError("Network error while booking appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedId) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-5 max-w-2xl mx-auto shadow-sm">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
          <CheckIcon className="w-8 h-8" />
        </div>
        <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          {locale === "en" ? "APPOINTMENT BOOKED" : "AFSPRAAK GEBOEKT"}
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {locale === "en"
            ? "Your workshop slot is reserved!"
            : "Uw werkplaatsafspraak is gereserveerd!"}
        </h1>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          {locale === "en"
            ? `We reserved ${quantity}x ${tire.brand} ${tire.model} (${formatTireSize(tire)}) for ${appointmentDate} at ${timeSlot}.`
            : `We hebben ${quantity}x ${tire.brand} ${tire.model} (${formatTireSize(tire)}) gereserveerd voor ${appointmentDate} om ${timeSlot}.`}
        </p>
        <div className="inline-block rounded-xl bg-slate-100 px-5 py-2.5 text-xs text-slate-600">
          {locale === "en" ? "Reference:" : "Referentie:"}{" "}
          <strong className="font-mono text-sm text-slate-900">{confirmedId}</strong>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          <Link
            href={
              confirmedToken
                ? `/appointments/${confirmedId}?token=${confirmedToken}`
                : `/appointments/${confirmedId}`
            }
            className="h-11 px-6 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold inline-flex items-center"
          >
            {locale === "en" ? "Manage / Update Appointment" : "Afspraak Beheren"}
          </Link>
          <Link
            href="/tires"
            className="h-11 px-6 rounded-xl border border-slate-300 text-slate-800 text-sm font-bold inline-flex items-center hover:bg-slate-50"
          >
            {locale === "en" ? "Back to Catalog" : "Terug naar Catalogus"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Stepper Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6">
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {stepsMeta.map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <div key={s.num} className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${done
                    ? "bg-emerald-600 text-white"
                    : active
                      ? "bg-[#0066FF] text-white"
                      : "bg-slate-100 text-slate-500"
                    }`}
                >
                  {done ? <CheckIcon className="w-4 h-4" /> : s.num}
                </div>
                <span
                  className={`text-xs sm:text-sm font-bold truncate ${active ? "text-slate-900" : "text-slate-500"
                    }`}
                >
                  {s.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Wizard Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* STEP 1: Tire & Service */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                  {tireImage ? (
                    <Image
                      src={tireImage}
                      alt={`${liveTire.brand} ${liveTire.model}`}
                      width={64}
                      height={64}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <TireGraphic className="w-14 h-14" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold uppercase text-[#0066FF]">
                    {liveTire.brand} • {liveTire.condition.toUpperCase()}
                  </div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {liveTire.model}
                  </div>
                  <div className="font-mono text-xs text-slate-600">
                    {formatTireSize(liveTire)} {liveTire.loadIndex}
                    {liveTire.speedIndex} • {liveTire.treadDepthMm.toFixed(1)} mm
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-slate-600">
                  {locale === "en" ? "Quantity:" : "Aantal:"}
                </label>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold"
                >
                  {[1, 2, 3, 4]
                    .filter((n) => n <= tire.stock)
                    .map((n) => (
                      <option key={n} value={n}>
                        {n}x (€{(tire.price * n).toFixed(2)})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <h2 className="text-base font-extrabold text-slate-900 mb-3">
                {locale === "en" ? "Choose Workshop Service" : "Kies Werkplaatsservice"}
              </h2>
              <div className="grid grid-cols-1 gap-3">
                {SERVICE_OPTIONS.map((opt) => {
                  const selected = serviceType === opt.id;
                  const optCost = opt.perTire * quantity + opt.flatFee;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setServiceType(opt.id)}
                      className={`p-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition-all cursor-pointer ${selected
                        ? "border-[#0066FF] bg-blue-50/60 ring-2 ring-[#0066FF]/15"
                        : "border-slate-200 hover:bg-slate-50"
                        }`}
                    >
                      <div className="flex items-start gap-3">
                        <WrenchIcon className="w-5 h-5 text-[#0066FF] shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-sm text-slate-900">
                            {locale === "en" ? opt.labelEn : opt.labelNl}
                          </div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            {locale === "en" ? opt.descEn : opt.descNl}
                          </div>
                        </div>
                      </div>
                      <div className="font-extrabold text-sm text-slate-900 shrink-0">
                        +€{optCost.toFixed(2)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="h-11 px-6 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-sm cursor-pointer"
              >
                {locale === "en" ? "Next: Date & Time →" : "Volgende: Datum & Tijd →"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Date & Time */}
        {step === 2 && (
          <div className="space-y-6">
            <div
              className={`p-4 rounded-2xl border text-xs sm:text-sm ${
                isWorkshopStock
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-sky-50 border-sky-200 text-sky-900"
              }`}
            >
              {isWorkshopStock ? (
                <span>
                  <strong>
                    {locale === "en"
                      ? "In stock in our workshop:"
                      : "Direct op voorraad in werkplaats:"}
                  </strong>{" "}
                  {locale === "en"
                    ? `Available for mounting starting tomorrow (${minDate}).`
                    : `Afspraak is vanaf morgen (${minDate}) al mogelijk.`}
                </span>
              ) : (
                <span>
                  <strong>
                    {locale === "en"
                      ? "On order from supplier (2–3 working days, 4–5 days over weekend):"
                      : "Op bestelling via leverancier (2–3 werkdagen, weekend 4–5 dagen):"}
                  </strong>{" "}
                  {locale === "en"
                    ? `Earliest mounting date starts automatically after delivery (${minDate}).`
                    : `Afspraakdatum start automatisch na levertijd (${minDate}).`}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {locale === "en" ? "Select Date" : "Kies Datum"}
                </label>
                <input
                  type="date"
                  min={minDate}
                  value={appointmentDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAppointmentDate(val < minDate ? minDate : val);
                  }}
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm font-semibold focus:border-[#0066FF] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {locale === "en" ? "Select Time Slot" : "Kies Tijdstip"}
                  </div>
                  {loadingSlots && (
                    <span className="text-[11px] font-semibold text-slate-400">
                      {locale === "en" ? "Checking free slots..." : "Beschikbaarheid laden..."}
                    </span>
                  )}
                </div>

                {isClosedDay ? (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                    {locale === "en"
                      ? "Our workshop is closed on this day. Please pick another date."
                      : "Onze werkplaats is gesloten op deze dag. Kies een andere datum."}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {(slotAvailability.length > 0
                        ? slotAvailability
                        : settings.appointmentTimeSlots.map((time) => ({
                            time,
                            booked: 0,
                            remaining: settings.maxBookingsPerSlot,
                            available: true,
                          }))
                      ).map((slot) => (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setTimeSlot(slot.time)}
                          className={`h-12 rounded-xl font-mono text-sm font-bold border transition-colors flex flex-col items-center justify-center ${
                            !slot.available
                              ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through"
                              : timeSlot === slot.time
                                ? "bg-[#0066FF] text-white border-[#0066FF] cursor-pointer"
                                : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100 cursor-pointer"
                          }`}
                        >
                          <span>{slot.time}</span>
                          {!slot.available && (
                            <span className="font-sans text-[10px] font-semibold no-underline">
                              {locale === "en" ? "Full" : "Bezet"}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    {slotAvailability.length > 0 &&
                      slotAvailability.every((s) => !s.available) && (
                        <p className="text-xs font-semibold text-amber-700 mt-2">
                          {locale === "en"
                            ? "All slots on this date are booked. Please choose another date."
                            : "Alle tijdstippen op deze datum zijn volgeboekt. Kies een andere datum."}
                        </p>
                      )}
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="h-11 px-5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                ← {locale === "en" ? "Back" : "Terug"}
              </button>
              <button
                type="button"
                disabled={!appointmentDate || !timeSlot || isClosedDay}
                onClick={() => setStep(3)}
                className="h-11 px-6 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
              >
                {locale === "en" ? "Next: Vehicle & Contact →" : "Volgende: Gegevens →"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Vehicle & Contact */}
        {step === 3 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep(4);
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {locale === "en" ? "Full Name *" : "Volledige naam *"}
                </label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerNameInput(e.target.value)}
                  placeholder="Jan de Vries"
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {locale === "en" ? "Email Address *" : "E-mailadres *"}
                </label>
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmailInput(e.target.value)}
                  placeholder="jan@example.com"
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {locale === "en" ? "Phone Number *" : "Telefoonnummer *"}
                </label>
                <input
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhoneInput(e.target.value)}
                  placeholder="+31 6 1234 5678"
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {locale === "en" ? "License Plate" : "Kenteken"}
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {locale === "en" ? "Car Make & Model (optional)" : "Automerk & Model (optioneel)"}
              </label>
              <input
                type="text"
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                placeholder="e.g. Volkswagen Golf 8"
                className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {locale === "en" ? "Workshop Notes (optional)" : "Opmerkingen (optioneel)"}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  locale === "en"
                    ? "e.g. Locking wheel nut key is in the glovebox"
                    : "bijv. Slotbout sleutel ligt in het dashboardkastje"
                }
                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-[#0066FF] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="h-11 px-5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                ← {locale === "en" ? "Back" : "Terug"}
              </button>
              <button
                type="submit"
                className="h-11 px-6 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-sm cursor-pointer"
              >
                {locale === "en" ? "Review Appointment →" : "Controleer Afspraak →"}
              </button>
            </div>
          </form>
        )}

        {/* STEP 4: Review & Confirm */}
        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-xl font-extrabold text-slate-900">
              {locale === "en" ? "Review Your Appointment" : "Controleer Uw Afspraak"}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-xs font-bold uppercase text-slate-400">
                  {locale === "en" ? "Tire & Service" : "Band & Service"}
                </div>
                <div className="font-bold text-slate-900">
                  {quantity}x {tire.brand} {tire.model} ({formatTireSize(tire)})
                </div>
                <div className="text-xs text-slate-600">
                  {locale === "en" ? selectedService.labelEn : selectedService.labelNl}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-xs font-bold uppercase text-slate-400">
                  {locale === "en" ? "Workshop Slot" : "Tijdstip"}
                </div>
                <div className="font-bold text-slate-900">
                  {appointmentDate} • {timeSlot}
                </div>
                <div className="text-xs text-slate-600">Ariana Bandenservice Workshop</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1 sm:col-span-2">
                <div className="text-xs font-bold uppercase text-slate-400">
                  {locale === "en" ? "Customer & Vehicle" : "Klant & Voertuig"}
                </div>
                <div className="font-bold text-slate-900">
                  {customerName} • {customerPhone} • {customerEmail}
                </div>
                <div className="text-xs text-slate-600">
                  {licensePlate ? `Plate: ${licensePlate}` : "No plate"}
                  {carModel ? ` • ${carModel}` : ""}
                  {notes ? ` • "${notes}"` : ""}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-700">
                {locale === "en"
                  ? "Estimated Total (Tires + Service, incl. VAT)"
                  : "Geschat Totaal (Banden + Service, incl. BTW)"}
              </div>
              <div className="text-2xl font-extrabold text-[#0066FF]">
                €{estimatedTotal.toFixed(2)}
              </div>
            </div>

            {/* Smart Email Verification */}
            {isAccountVerified ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs sm:text-sm text-emerald-800 font-semibold">
                <CheckIcon className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  {locale === "en"
                    ? `Email ${customerEmail} is verified via your account.`
                    : `E-mailadres ${customerEmail} is geverifieerd via uw account.`}
                </span>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      {locale === "en" ? "Verify Your Email" : "Verifieer Uw E-mailadres"}
                    </div>
                    <p className="text-xs text-slate-500">
                      {locale === "en"
                        ? `We will send a 6-digit code to ${customerEmail} via Resend.`
                        : `We sturen een 6-cijferige code naar ${customerEmail} via Resend.`}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={sendingOtp}
                    onClick={handleSendOtp}
                    className="h-9 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                  >
                    {sendingOtp
                      ? locale === "en"
                        ? "Sending..."
                        : "Verzenden..."
                      : otpSent
                        ? locale === "en"
                          ? "Resend Code"
                          : "Code Opnieuw Sturen"
                        : locale === "en"
                          ? "Send Verification Code"
                          : "Stuur Verificatiecode"}
                  </button>
                </div>

                {otpSent && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="6-digit code"
                      className="h-10 w-full sm:w-48 rounded-xl border border-slate-300 bg-white px-3.5 font-mono text-base font-bold tracking-widest focus:border-[#0066FF] focus:outline-none"
                    />
                    <span className="text-xs text-emerald-700 font-semibold">
                      {locale === "en"
                        ? "Code sent! Check your inbox."
                        : "Code verzonden! Controleer uw inbox."}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="h-11 px-5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                ← {locale === "en" ? "Back" : "Terug"}
              </button>
              <button
                type="button"
                disabled={submitting || (!isAccountVerified && verificationCode.length !== 6)}
                onClick={handleConfirm}
                className="h-11 px-7 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
              >
                {submitting
                  ? locale === "en"
                    ? "Booking..."
                    : "Bezig met boeken..."
                  : isAccountVerified
                    ? locale === "en"
                      ? "Confirm Appointment"
                      : "Afspraak Bevestigen"
                    : locale === "en"
                      ? "Verify & Confirm Appointment"
                      : "Verifieer & Bevestig Afspraak"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
