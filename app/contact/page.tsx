"use client";

import React, { useState } from "react";
import { useShop } from "@/components/ShopProvider";
import { CheckIcon, WrenchIcon } from "@/components/Icons";

export default function ContactPage() {
  const { locale, currentUser } = useShop();
  const [nameInput, setNameInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [tireInfo, setTireInfo] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const name = nameInput ?? currentUser?.name ?? "";
  const email = emailInput ?? currentUser?.email ?? "";
  const phone = phoneInput ?? currentUser?.phone ?? "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, tireInfo, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send message.");
        return;
      }
      setSubmitted(true);
      setTireInfo("");
      setMessage("");
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 bg-slate-50">
      <section className="bg-[#0B1220] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
            ARIANA BANDENSERVICE • LEDEGEM
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {locale === "en" ? "Contact & Workshop" : "Contact & Werkplaats"}
          </h1>
          <p className="text-base text-slate-300 max-w-2xl">
            {locale === "en"
              ? "Questions about a tire size, 2dehands tire stock, or mounting? Send us a message or call us directly."
              : "Vragen over een bandenmaat, voorraad 2dehands banden of montage? Stuur ons een bericht of bel direct."}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-[#0066FF] flex items-center justify-center">
              <WrenchIcon className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Ariana Bandenservice Workshop
            </h2>
            <div className="space-y-2.5 text-sm text-slate-600">
              <div>
                <strong className="text-slate-900">
                  {locale === "en" ? "Address:" : "Adres:"}
                </strong>{" "}
                Provinciebaan 192, 8880 Ledegem
              </div>
              <div>
                <strong className="text-slate-900">
                  {locale === "en" ? "Phone:" : "Telefoon:"}
                </strong>{" "}
                <a
                  href="tel:+32467662197"
                  className="text-[#0066FF] font-semibold hover:underline"
                >
                  +32 467 66 21 97
                </a>
              </div>
              <div>
                <strong className="text-slate-900">Email:</strong>{" "}
                <a
                  href="mailto:info@arianabandenservice.be"
                  className="text-[#0066FF] font-semibold hover:underline"
                >
                  info@arianabandenservice.be
                </a>
              </div>
              <div className="pt-1">
                <strong className="text-slate-900">
                  {locale === "en" ? "Opening Hours:" : "Openingstijden:"}
                </strong>
                <ul className="mt-1 space-y-1 text-xs sm:text-sm">
                  <li>Mon – Fri: 08:30 – 18:00</li>
                  <li>Saturday: 09:00 – 16:00</li>
                  <li>Sunday: Closed</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          {submitted ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                <CheckIcon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                {locale === "en" ? "Message Sent!" : "Bericht Verzonden!"}
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {locale === "en"
                  ? "Thank you for contacting Ariana Bandenservice. We have sent a confirmation to your email and will reply shortly."
                  : "Bedankt voor uw bericht aan Ariana Bandenservice. We hebben een bevestiging gestuurd en reageren zo spoedig mogelijk."}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-2 px-5 h-10 rounded-xl bg-[#0066FF] text-white text-sm font-semibold cursor-pointer"
              >
                {locale === "en" ? "Send another message" : "Nog een bericht sturen"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">
                {locale === "en"
                  ? "Send a message or request a quote"
                  : "Stuur een bericht of vraag een offerte aan"}
              </h2>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={locale === "en" ? "Full Name *" : "Volledige naam *"}
                  className="h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={locale === "en" ? "Email Address *" : "E-mailadres *"}
                  className="h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder={
                    locale === "en" ? "Phone Number (optional)" : "Telefoonnummer (optioneel)"
                  }
                  className="h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
                <input
                  type="text"
                  value={tireInfo}
                  onChange={(e) => setTireInfo(e.target.value)}
                  placeholder={
                    locale === "en"
                      ? "Tire size or license plate (e.g. 205/55 R16)"
                      : "Bandenmaat of kenteken (bijv. 205/55 R16)"
                  }
                  className="h-11 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
              </div>

              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={locale === "en" ? "Your message..." : "Uw bericht..."}
                className="w-full rounded-xl border border-slate-300 p-3.5 text-sm focus:border-[#0066FF] focus:outline-none"
              />

              <button
                type="submit"
                disabled={submitting}
                className="h-11 px-6 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white font-bold text-sm cursor-pointer transition-colors"
              >
                {submitting
                  ? locale === "en"
                    ? "Sending..."
                    : "Verzenden..."
                  : locale === "en"
                    ? "Send Message"
                    : "Verstuur Bericht"}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
