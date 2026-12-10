"use client";

import React, { useState } from "react";
import Link from "next/link";
import { signUp } from "@/lib/auth-client";
import { useShop } from "@/components/ShopProvider";

export default function RegisterPage() {
  const { locale } = useShop();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [licensePlate, setLicensePlate] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError(
        locale === "en"
          ? "Password must be at least 8 characters."
          : "Wachtwoord moet minimaal 8 tekens bevatten."
      );
      return;
    }

    setLoading(true);
    try {
      const { error: signUpError } = await signUp.email({
        email: email.trim().toLowerCase(),
        password,
        name: name.trim(),
        phone: phone.trim(),
        licensePlate: licensePlate.trim().toUpperCase(),
        callbackURL: "/account",
      });

      if (signUpError) {
        setError(signUpError.message || "Registration failed.");
        return;
      }

      setVerificationSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the authentication server."
      );
    } finally {
      setLoading(false);
    }
  };

  if (verificationSent) {
    return (
      <main className="flex-1 bg-slate-50 py-12 px-4 sm:px-6 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 text-center space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
            {locale === "en" ? "CHECK YOUR INBOX" : "CONTROLEER UW INBOX"}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {locale === "en" ? "Verify your email address" : "Verifieer uw e-mailadres"}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {locale === "en"
              ? `We sent a verification link to ${email.trim().toLowerCase()}. Click the link in the email to activate your account.`
              : `We hebben een verificatielink gestuurd naar ${email.trim().toLowerCase()}. Klik op de link in de e-mail om uw account te activeren.`}
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              className="inline-flex items-center justify-center w-full h-11 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-sm transition-colors"
            >
              {locale === "en" ? "Go to Sign In" : "Ga naar Inloggen"}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-slate-50 py-12 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
            ARIANA BANDENSERVICE
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
            {locale === "en" ? "Create an Account" : "Account Aanmaken"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {locale === "en"
              ? "Save your license plate, track orders, and book workshop mounting faster."
              : "Sla uw kenteken op, volg bestellingen en boek sneller werkplaatsmontage."}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {locale === "en" ? "Full Name" : "Volledige naam"}
            </label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jan de Vries"
              className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {locale === "en" ? "Email Address" : "E-mailadres"}
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jan@example.com"
              className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {locale === "en" ? "Phone Number" : "Telefoonnummer"}
              </label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+31 6 1234 5678"
                className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {locale === "en" ? "License Plate (optional)" : "Kenteken (optioneel)"}
              </label>
              <input
                type="text"
                value={licensePlate}
                onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                placeholder="AB-123-C"
                className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm font-mono uppercase focus:border-[#0066FF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {locale === "en" ? "Password (min. 8 characters)" : "Wachtwoord (min. 8 tekens)"}
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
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
                ? "Creating account..."
                : "Account aanmaken..."
              : locale === "en"
                ? "Create Account"
                : "Account Aanmaken"}
          </button>
        </form>

        <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-600">
          {locale === "en" ? "Already have an account?" : "Heeft u al een account?"}{" "}
          <Link href="/login" className="font-bold text-[#0066FF] hover:underline">
            {locale === "en" ? "Sign in" : "Inloggen"}
          </Link>
        </div>
      </div>
    </main>
  );
}
