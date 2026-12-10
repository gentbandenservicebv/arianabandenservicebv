"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { resetPassword } from "@/lib/auth-client";
import { useShop } from "@/components/ShopProvider";

export function ResetPasswordClient() {
  const { locale } = useShop();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const tokenError = searchParams.get("error");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError(
        locale === "en"
          ? "Missing or invalid reset token. Please request a new reset link."
          : "Ongeldige of ontbrekende resetlink. Vraag een nieuwe herstellink aan."
      );
      return;
    }

    if (newPassword.length < 8) {
      setError(
        locale === "en"
          ? "Password must be at least 8 characters."
          : "Wachtwoord moet minstens 8 tekens bevatten."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(
        locale === "en"
          ? "Passwords do not match."
          : "Wachtwoorden komen niet overeen."
      );
      return;
    }

    setLoading(true);
    try {
      const { error: resetErr } = await resetPassword({
        newPassword,
        token,
      });
      if (resetErr) {
        setError(
          resetErr.message ||
            (locale === "en"
              ? "Reset link expired or invalid. Please request a new one."
              : "De herstellink is verlopen of ongeldig. Vraag een nieuwe aan.")
        );
        return;
      }
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : locale === "en"
            ? "Could not reset password."
            : "Kon wachtwoord niet resetten."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
          ARIANA BANDENSERVICE
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
          {locale === "en" ? "Set New Password" : "Nieuw Wachtwoord Instellen"}
        </h1>
      </div>

      {(tokenError || (!token && !done)) && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800 space-y-2">
          <div>
            {locale === "en"
              ? "This password reset link is invalid or expired."
              : "Deze wachtwoord-resetlink is ongeldig of verlopen."}
          </div>
          <Link
            href="/forgot-password"
            className="inline-block font-bold text-[#0066FF] hover:underline"
          >
            {locale === "en" ? "Request a new link →" : "Nieuwe link aanvragen →"}
          </Link>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {done ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-emerald-800">
            {locale === "en"
              ? "Your password has been updated! You can now sign in."
              : "Uw wachtwoord is bijgewerkt! U kunt nu inloggen."}
          </div>
          <Link
            href="/login"
            className="w-full h-11 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-sm flex items-center justify-center"
          >
            {locale === "en" ? "Sign In Now" : "Nu Inloggen"}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {locale === "en" ? "New Password (min 8 chars)" : "Nieuw Wachtwoord (min 8 tekens)"}
            </label>
            <input
              required
              minLength={8}
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {locale === "en" ? "Confirm New Password" : "Bevestig Nieuw Wachtwoord"}
            </label>
            <input
              required
              minLength={8}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !token}
            className="w-full h-11 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer"
          >
            {loading
              ? locale === "en"
                ? "Updating..."
                : "Opslaan..."
              : locale === "en"
                ? "Update Password"
                : "Wachtwoord Opslaan"}
          </button>
        </form>
      )}
    </div>
  );
}
