"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";

const CONSENT_STORAGE_KEY = "abs_cookie_consent_v1";
const VISITOR_STORAGE_KEY = "abs_visitor_id_v1";

interface SavedConsent {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  choice: "accept_all" | "essential_only" | "custom";
  savedAt: string;
}

function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing) return existing;
    const next =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `v-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(VISITOR_STORAGE_KEY, next);
    return next;
  } catch {
    return `v-${Date.now()}`;
  }
}

export function CookieConsentBanner({ locale }: { locale: Locale }) {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [marketing, setMarketing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
        if (!raw) {
          setVisible(true);
        } else {
          const parsed = JSON.parse(raw) as SavedConsent;
          setAnalytics(Boolean(parsed.analytics));
          setMarketing(Boolean(parsed.marketing));
        }
      } catch {
        setVisible(true);
      }
    }, 0);

    const handleOpenSettings = () => {
      setShowCustomize(true);
      setVisible(true);
    };

    window.addEventListener("abs:open-cookie-settings", handleOpenSettings);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("abs:open-cookie-settings", handleOpenSettings);
    };
  }, []);

  if (!visible) return null;

  const saveConsent = async (
    choice: "accept_all" | "essential_only" | "custom",
    nextAnalytics: boolean,
    nextMarketing: boolean
  ) => {
    setSaving(true);
    const payload: SavedConsent = {
      necessary: true,
      analytics: nextAnalytics,
      marketing: nextMarketing,
      choice,
      savedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }

    const visitorId = getOrCreateVisitorId();
    try {
      await fetch("/api/cookie-consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId,
          analytics: nextAnalytics,
          marketing: nextMarketing,
          choice,
          locale,
          pageUrl:
            typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });
    } catch {
      // Ignore network errors so banner still closes
    } finally {
      setSaving(false);
      setVisible(false);
      setShowCustomize(false);
    }
  };

  return (
    <div
      className="fixed bottom-4 left-4 right-4 z-50 flex justify-center pointer-events-none"
      role="dialog"
      aria-label={locale === "en" ? "Cookie preferences" : "Cookievoorkeuren"}
    >
      <div className="pointer-events-auto w-full max-w-4xl rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md shadow-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#0066FF]">
              {locale === "en" ? "COOKIES & PRIVACY" : "COOKIES & PRIVACY"}
            </div>
            <h3 className="text-base font-extrabold text-slate-900">
              {locale === "en"
                ? "We respect your privacy"
                : "Wij respecteren uw privacy"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {locale === "en"
                ? "We use essential cookies for your shopping cart, login session, and secure Stripe checkout. Optional analytics and marketing cookies help us improve our tire catalog."
                : "Wij gebruiken noodzakelijke cookies voor uw winkelwagen, inlogsessie en veilige Stripe-betalingen. Optionele analytische en marketingcookies helpen ons onze bandencatalogus te verbeteren."}{" "}
              <Link
                href="/cookies"
                className="font-bold text-[#0066FF] hover:underline"
              >
                {locale === "en" ? "Cookie Policy" : "Cookiebeleid"}
              </Link>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={saving}
              onClick={() => saveConsent("essential_only", false, false)}
              className="h-10 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
            >
              {locale === "en" ? "Essential Only" : "Alleen noodzakelijk"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => setShowCustomize((prev) => !prev)}
              className="h-10 px-3.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
            >
              {locale === "en" ? "Customize" : "Instellingen"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveConsent("accept_all", true, true)}
              className="h-10 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold cursor-pointer"
            >
              {locale === "en" ? "Accept All" : "Alles accepteren"}
            </button>
          </div>
        </div>

        {showCustomize && (
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    {locale === "en" ? "Necessary" : "Noodzakelijk"}
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700">
                    {locale === "en" ? "Always on" : "Altijd actief"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {locale === "en"
                    ? "Cart, session auth, and checkout security."
                    : "Winkelwagen, sessie en betaalbeveiliging."}
                </p>
              </div>

              <label className="p-3 rounded-xl border border-slate-200 bg-white cursor-pointer flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    {locale === "en" ? "Analytics" : "Statistieken"}
                  </span>
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="w-4 h-4 accent-[#0066FF]"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {locale === "en"
                    ? "Helps us understand popular tire sizes and searches."
                    : "Helpt ons populaire bandenmaten beter aan te bieden."}
                </p>
              </label>

              <label className="p-3 rounded-xl border border-slate-200 bg-white cursor-pointer flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    Marketing
                  </span>
                  <input
                    type="checkbox"
                    checked={marketing}
                    onChange={(e) => setMarketing(e.target.checked)}
                    className="w-4 h-4 accent-[#0066FF]"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {locale === "en"
                    ? "Seasonal tire promotions and workshop offers."
                    : "Seizoensacties en werkplaatsaanbiedingen."}
                </p>
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => saveConsent("custom", analytics, marketing)}
                className="h-9 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                {locale === "en" ? "Save Preferences" : "Voorkeuren opslaan"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
