"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { useShop } from "@/components/ShopProvider";

interface AppointmentRecord {
  id: string;
  tireBrand: string;
  tireModel: string;
  tireSize: string;
  tireCondition: string;
  quantity: number;
  serviceType: string;
  appointmentDate: string;
  timeSlot: string;
  licensePlate: string | null;
  estimatedTotal: number;
  status: string;
}

interface OrderRecord {
  id: string;
  createdAt: string;
  total: number;
  status: string;
  fulfillment: string;
  items: {
    tireId: string;
    brand: string;
    model: string;
    size: string;
    condition: string;
    quantity: number;
  }[];
}

export default function AccountPage() {
  const { locale, currentUser, sessionPending, logoutUser } = useShop();
  const [tab, setTab] = useState<"activity" | "settings">("activity");
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [dbOrders, setDbOrders] = useState<OrderRecord[]>([]);

  // Profile form state
  const [nameInput, setNameInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [plateInput, setPlateInput] = useState<string | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  useEffect(() => {
    if (!currentUser) return;
    fetch("/api/appointments")
      .then((res) => (res.ok ? res.json() : { appointments: [] }))
      .then((data) => {
        if (Array.isArray(data.appointments)) setAppointments(data.appointments);
      })
      .catch(() => {});

    fetch("/api/orders")
      .then((res) => (res.ok ? res.json() : { orders: [] }))
      .then((data) => {
        if (Array.isArray(data.orders)) setDbOrders(data.orders);
      })
      .catch(() => {});
  }, [currentUser]);

  if (sessionPending) {
    return (
      <main className="flex-1 bg-slate-50 py-16 px-4 text-center text-sm text-slate-500">
        Loading account...
      </main>
    );
  }

  if (!currentUser) {
    return (
      <main className="flex-1 bg-slate-50 py-16 px-4 sm:px-6 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
          <h1 className="text-2xl font-extrabold text-slate-900">
            {locale === "en" ? "Your Account" : "Uw Account"}
          </h1>
          <p className="text-sm text-slate-600">
            {locale === "en"
              ? "Sign in or create a free account to view your orders, appointments, and profile settings."
              : "Log in of maak een gratis account aan om uw bestellingen, afspraken en profielinstellingen te bekijken."}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="px-5 h-10 rounded-xl bg-[#0066FF] text-white text-sm font-bold inline-flex items-center"
            >
              {locale === "en" ? "Sign In" : "Inloggen"}
            </Link>
            <Link
              href="/register"
              className="px-5 h-10 rounded-xl border border-slate-300 text-slate-800 text-sm font-bold inline-flex items-center"
            >
              {locale === "en" ? "Register" : "Registreren"}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const name = nameInput ?? currentUser.name;
  const phone = phoneInput ?? currentUser.phone ?? "";
  const licensePlate = plateInput ?? currentUser.licensePlate ?? "";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr("");
    setProfileMsg("");
    setProfileSaving(true);
    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        phone: phone.trim(),
        licensePlate: licensePlate.trim().toUpperCase(),
      });
      if (error) {
        setProfileErr(error.message || "Failed to update profile.");
        return;
      }
      setProfileMsg(
        locale === "en"
          ? "Profile updated successfully."
          : "Profiel succesvol bijgewerkt."
      );
    } catch {
      setProfileErr("Network error while updating profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwErr("");
    setPwMsg("");

    if (newPassword.length < 8) {
      setPwErr(
        locale === "en"
          ? "New password must be at least 8 characters."
          : "Nieuw wachtwoord moet minimaal 8 tekens bevatten."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr(
        locale === "en"
          ? "New passwords do not match."
          : "Nieuwe wachtwoorden komen niet overeen."
      );
      return;
    }

    setPwSaving(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      });
      if (error) {
        setPwErr(error.message || "Failed to change password.");
        return;
      }
      setPwMsg(
        locale === "en"
          ? "Password updated successfully."
          : "Wachtwoord succesvol gewijzigd."
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPwErr("Network error while changing password.");
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <main className="flex-1 bg-slate-50 py-10 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Profile Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
              {currentUser.role === "admin" ? "ADMIN ACCOUNT" : "CUSTOMER ACCOUNT"}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {currentUser.name}
            </h1>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
              <span>{currentUser.email}</span>
              {currentUser.phone && (
                <>
                  <span>•</span>
                  <span>{currentUser.phone}</span>
                </>
              )}
              {currentUser.licensePlate && (
                <>
                  <span>•</span>
                  <span className="font-mono font-bold text-slate-900">
                    {currentUser.licensePlate}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentUser.role === "admin" && (
              <Link
                href="/admin"
                className="px-4 h-10 rounded-xl bg-[#0066FF] text-white text-sm font-bold inline-flex items-center"
              >
                Admin Dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={logoutUser}
              className="px-4 h-10 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {locale === "en" ? "Sign Out" : "Uitloggen"}
            </button>
          </div>
        </div>

        {/* Account Tabs */}
        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
          <button
            type="button"
            onClick={() => setTab("activity")}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer ${
              tab === "activity"
                ? "bg-[#0066FF] text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {locale === "en" ? "Appointments & Orders" : "Afspraken & Bestellingen"}
          </button>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer ${
              tab === "settings"
                ? "bg-[#0066FF] text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {locale === "en" ? "Profile & Settings" : "Profiel & Instellingen"}
          </button>
        </div>

        {tab === "activity" ? (
          <div className="space-y-6">
            {/* Workshop Appointments */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-slate-900">
                  {locale === "en"
                    ? "My Workshop Appointments"
                    : "Mijn Werkplaatsafspraken"}{" "}
                  ({appointments.length})
                </h2>
                <Link
                  href="/tires"
                  className="text-xs font-bold text-[#0066FF] hover:underline"
                >
                  {locale === "en"
                    ? "+ Book new appointment"
                    : "+ Nieuwe afspraak boeken"}
                </Link>
              </div>

              {appointments.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  {locale === "en"
                    ? "No workshop appointments booked yet. Pick any tire in the catalog to book mounting."
                    : "Nog geen werkplaatsafspraken geboekt. Kies een band in de catalogus om montage te boeken."}
                </p>
              ) : (
                <div className="space-y-3">
                  {appointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-sm text-slate-900">
                            {apt.id}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-blue-50 text-[#0066FF] border border-blue-200">
                            {apt.status.replace("_", " ")}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-slate-900">
                          {apt.quantity}x {apt.tireBrand} {apt.tireModel} ({apt.tireSize})
                        </div>
                        <div className="text-xs text-slate-600">
                          {apt.appointmentDate} at {apt.timeSlot} •{" "}
                          {apt.serviceType.replace("_", " ")}
                          {apt.licensePlate ? ` • Plate: ${apt.licensePlate}` : ""}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right font-extrabold text-slate-900">
                          €{apt.estimatedTotal.toFixed(2)}
                        </div>
                        <Link
                          href={`/appointments/${apt.id}`}
                          className="px-3.5 h-9 rounded-xl border border-slate-300 bg-white hover:border-[#0066FF] hover:text-[#0066FF] text-xs font-bold text-slate-800 inline-flex items-center"
                        >
                          {locale === "en" ? "Manage / Cancel" : "Beheren"}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Order History */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">
                {locale === "en" ? "My Orders" : "Mijn Bestellingen"} ({dbOrders.length})
              </h2>

              {dbOrders.length === 0 ? (
                <div className="py-6 text-center space-y-3">
                  <p className="text-sm text-slate-500">
                    {locale === "en"
                      ? "You haven't placed any orders yet."
                      : "U heeft nog geen bestellingen geplaatst."}
                  </p>
                  <Link
                    href="/tires"
                    className="inline-flex items-center px-5 h-10 rounded-xl bg-[#0066FF] text-white text-sm font-bold"
                  >
                    {locale === "en" ? "Browse Tires" : "Bekijk Banden"}
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {dbOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono font-bold text-sm text-slate-900">
                            {order.id}
                          </span>
                          <span className="text-xs text-slate-500 ml-3">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-blue-50 text-[#0066FF] border border-blue-200">
                            {order.status}
                          </span>
                          <span className="font-extrabold text-slate-900">
                            €{order.total.toFixed(2)}
                          </span>
                          <a
                            href={`/api/orders/${order.id}/invoice`}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-[11px] font-bold text-slate-700"
                          >
                            PDF
                          </a>
                        </div>
                      </div>
                      <div className="text-xs text-slate-600 space-y-1">
                        {order.items.map((item) => (
                          <div key={`${order.id}-${item.tireId}`}>
                            {item.quantity}x{" "}
                            <strong>
                              {item.brand} {item.model}
                            </strong>{" "}
                            ({item.size}) — {item.condition.toUpperCase()}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* PROFILE & SETTINGS TAB */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Personal & Vehicle Profile */}
            <form
              onSubmit={handleSaveProfile}
              className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4"
            >
              <h2 className="text-xl font-extrabold text-slate-900">
                {locale === "en" ? "Profile Details" : "Profielgegevens"}
              </h2>

              {profileMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                  {profileMsg}
                </div>
              )}
              {profileErr && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {profileErr}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Email
                </label>
                <input
                  disabled
                  type="email"
                  value={currentUser.email}
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-100 px-3.5 text-sm text-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {locale === "en" ? "Full Name" : "Volledige naam"}
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {locale === "en" ? "Phone Number" : "Telefoonnummer"}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="+32 467 00 00 00"
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {locale === "en" ? "Saved License Plate" : "Opgeslagen Kenteken"}
                </label>
                <input
                  type="text"
                  value={licensePlate}
                  onChange={(e) => setPlateInput(e.target.value.toUpperCase())}
                  placeholder="1-ABC-123"
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm font-mono uppercase focus:border-[#0066FF] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={profileSaving}
                className="h-11 px-6 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
              >
                {profileSaving
                  ? locale === "en"
                    ? "Saving..."
                    : "Opslaan..."
                  : locale === "en"
                    ? "Save Profile"
                    : "Profiel Opslaan"}
              </button>
            </form>

            {/* Change Password */}
            <form
              onSubmit={handleChangePassword}
              className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4"
            >
              <h2 className="text-xl font-extrabold text-slate-900">
                {locale === "en" ? "Change Password" : "Wachtwoord Wijzigen"}
              </h2>

              {pwMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                  {pwMsg}
                </div>
              )}
              {pwErr && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {pwErr}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {locale === "en" ? "Current Password" : "Huidig Wachtwoord"}
                </label>
                <input
                  required
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {locale === "en"
                    ? "New Password (min. 8 chars)"
                    : "Nieuw Wachtwoord (min. 8 tekens)"}
                </label>
                <input
                  required
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {locale === "en"
                    ? "Confirm New Password"
                    : "Bevestig Nieuw Wachtwoord"}
                </label>
                <input
                  required
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={pwSaving}
                className="h-11 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
              >
                {pwSaving
                  ? locale === "en"
                    ? "Updating..."
                    : "Bijwerken..."
                  : locale === "en"
                    ? "Update Password"
                    : "Wachtwoord Bijwerken"}
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
