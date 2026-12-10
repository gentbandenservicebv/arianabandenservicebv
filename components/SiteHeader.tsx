"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { COPY } from "@/lib/i18n";
import { useShop } from "./ShopProvider";
import { CartIcon, CloseIcon } from "./Icons";

export function SiteHeader() {
  const { locale, setLocale, settings, totalCartItems, openCart, currentUser } = useShop();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = COPY[locale];
  const promoText =
    locale === "nl" ? settings.promoBannerNl : settings.promoBannerEn;

  const navLinkClass = (active: boolean) =>
    `transition-colors ${
      active ? "text-[#0066FF]" : "text-slate-700 hover:text-[#0066FF]"
    }`;

  return (
    <>
      {/* Top Promo Strip */}
      <div className="bg-[#0066FF] text-white text-xs font-medium py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span className="truncate">{promoText}</span>
          <div className="flex items-center gap-1 bg-white/15 rounded-lg p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                locale === "en" ? "bg-white text-[#0066FF]" : "text-white/90 hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("nl")}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                locale === "nl" ? "bg-white text-[#0066FF]" : "text-white/90 hover:text-white"
              }`}
            >
              NL
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <Image
              src="/logo.png"
              alt="Ariana Bandenservice"
              width={160}
              height={46}
              className="h-11 w-auto object-contain"
              priority
            />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
            <Link href="/" className={navLinkClass(pathname === "/")}>
              Home
            </Link>
            <Link href="/tires" className={navLinkClass(pathname.startsWith("/tires"))}>
              {t.nav.catalog}
            </Link>
            <Link href="/used-tires" className={navLinkClass(pathname === "/used-tires")}>
              {t.nav.usedTires}
            </Link>
            <Link href="/brands" className={navLinkClass(pathname.startsWith("/brands"))}>
              {locale === "en" ? "Brands" : "Merken"}
            </Link>
            <Link href="/services" className={navLinkClass(pathname === "/services")}>
              {t.nav.services}
            </Link>
            <Link href="/contact" className={navLinkClass(pathname === "/contact")}>
              {locale === "en" ? "Contact" : "Contact"}
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {currentUser ? (
              <Link
                href={currentUser.role === "admin" ? "/admin" : "/account"}
                className="hidden sm:inline-flex items-center h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 transition-colors"
              >
                {currentUser.role === "admin" ? "Admin" : currentUser.name.split(" ")[0]}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex items-center h-10 px-3 text-xs font-bold text-slate-700 hover:text-[#0066FF]"
                >
                  {locale === "en" ? "Sign In" : "Inloggen"}
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-flex items-center h-10 px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-800 transition-colors"
                >
                  {locale === "en" ? "Register" : "Registreren"}
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={openCart}
              className="inline-flex items-center gap-2.5 h-10 px-3.5 sm:px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <CartIcon className="w-4 h-4" />
              <span className="hidden sm:inline">{t.nav.cart}</span>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#0066FF] text-white text-xs font-bold">
                {totalCartItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <CloseIcon className="w-5 h-5" />
              ) : (
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                >
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="18" x2="20" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-lg">
            <nav className="flex flex-col gap-1 text-sm font-semibold">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-xl ${
                  pathname === "/" ? "bg-blue-50 text-[#0066FF]" : "text-slate-800 hover:bg-slate-50"
                }`}
              >
                Home
              </Link>
              <Link
                href="/tires"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-xl ${
                  pathname.startsWith("/tires") ? "bg-blue-50 text-[#0066FF]" : "text-slate-800 hover:bg-slate-50"
                }`}
              >
                {t.nav.catalog}
              </Link>
              <Link
                href="/used-tires"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-xl ${
                  pathname === "/used-tires" ? "bg-blue-50 text-[#0066FF]" : "text-slate-800 hover:bg-slate-50"
                }`}
              >
                {t.nav.usedTires}
              </Link>
              <Link
                href="/brands"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-xl ${
                  pathname.startsWith("/brands") ? "bg-blue-50 text-[#0066FF]" : "text-slate-800 hover:bg-slate-50"
                }`}
              >
                {locale === "en" ? "Brands" : "Merken"}
              </Link>
              <Link
                href="/services"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-xl ${
                  pathname === "/services" ? "bg-blue-50 text-[#0066FF]" : "text-slate-800 hover:bg-slate-50"
                }`}
              >
                {t.nav.services}
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-xl ${
                  pathname === "/contact" ? "bg-blue-50 text-[#0066FF]" : "text-slate-800 hover:bg-slate-50"
                }`}
              >
                Contact
              </Link>
            </nav>

            <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
              {currentUser ? (
                <Link
                  href={currentUser.role === "admin" ? "/admin" : "/account"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 h-10 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 flex items-center justify-center"
                >
                  {currentUser.role === "admin"
                    ? "Admin Dashboard"
                    : `${locale === "en" ? "My Account" : "Mijn Account"} (${currentUser.name.split(" ")[0]})`}
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 h-10 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 flex items-center justify-center"
                  >
                    {locale === "en" ? "Sign In" : "Inloggen"}
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 h-10 rounded-xl bg-[#0066FF] text-xs font-bold text-white flex items-center justify-center"
                  >
                    {locale === "en" ? "Register" : "Registreren"}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
