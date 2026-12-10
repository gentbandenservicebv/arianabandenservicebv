"use client";

import React, { useState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/lib/auth-client";
import { useShop } from "@/components/ShopProvider";

export default function ForgotPasswordPage() {
  const { locale } = useShop();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/reset-password`
          : "/reset-password";

      const { error: resetError } = await requestPasswordReset({
        email: email.trim().toLowerCase(),
        redirectTo,
      });

      if (resetError) {
        setError(
          resetError.message ||
            (locale === "en"
              ? "Could not send password reset email."
              : "Kon geen herstelmail verzenden.")
        );
        return;
      }

      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : locale === "en"
            ? "Network error while requesting password reset."
            : "Netwerkfout bij het aanvragen van wachtwoordherstel."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 bg-slate-50 py-12 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
            ARIANA BANDENSERVICE
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
            {locale === "en" ? "Forgot Password" : "Wachtwoord Vergeten"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {locale === "en"
              ? "Enter your email address and we will send you a link to reset your password."
              : "Vul uw e-mailadres in en wij sturen u een link om een nieuw wachtwoord in te stellen."}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {sent ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-emerald-800 leading-relaxed">
              {locale === "en"
                ? `If an account exists for ${email}, we sent a password reset link. Please check your inbox (and spam folder).`
                : `Als er een account bestaat voor ${email}, hebben wij een herstellink verzonden. Controleer uw inbox (en spammap).`}
            </div>
            <Link
              href="/login"
              className="w-full h-11 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-sm flex items-center justify-center"
            >
              {locale === "en" ? "Back to Sign In" : "Terug naar Inloggen"}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {locale === "en" ? "Email Address" : "E-mailadres"}
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="naam@voorbeeld.be"
                className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              {loading
                ? locale === "en"
                  ? "Sending..."
                  : "Verzenden..."
                : locale === "en"
                  ? "Send Reset Link"
                  : "Herstellink Versturen"}
            </button>
          </form>
        )}

        <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-600">
          <Link href="/login" className="font-bold text-[#0066FF] hover:underline">
            ← {locale === "en" ? "Back to Sign In" : "Terug naar Inloggen"}
          </Link>
        </div>
      </div>
    </main>
  );
}
