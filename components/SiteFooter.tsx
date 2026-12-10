"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { COPY } from "@/lib/i18n";
import { useShop } from "./ShopProvider";

export function SiteFooter() {
  const { locale, settings } = useShop();
  const t = COPY[locale];

  return (
    <footer className="bg-[#0B1220] text-slate-400 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 items-start">
        <div className="space-y-3">
          <Image
            src="/logo.png"
            alt="Ariana Bandenservice"
            width={150}
            height={44}
            className="h-10 w-auto object-contain"
          />
          <p className="text-xs leading-relaxed max-w-sm">{t.footer.about}</p>
        </div>

        <div className="text-xs space-y-2">
          <div className="text-white font-semibold uppercase tracking-wider mb-2">
            {locale === "en" ? "Pages" : "Pagina's"}
          </div>
          <div className="flex flex-col gap-1.5">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/tires" className="hover:text-white transition-colors">
              {t.nav.catalog}
            </Link>
            <Link href="/used-tires" className="hover:text-white transition-colors">
              {t.nav.usedTires}
            </Link>
            <Link href="/brands" className="hover:text-white transition-colors">
              {locale === "en" ? "Brands" : "Merken"}
            </Link>
            <Link href="/services" className="hover:text-white transition-colors">
              {t.nav.services}
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
            <Link href="/register" className="hover:text-white transition-colors">
              {locale === "en" ? "Register / Account" : "Registreren / Account"}
            </Link>
          </div>
        </div>

        <div className="text-xs space-y-2">
          <div className="text-white font-semibold uppercase tracking-wider mb-2">
            {locale === "en" ? "Legal & Info" : "Juridisch & Info"}
          </div>
          <div className="flex flex-col gap-1.5">
            <Link href="/privacy" className="hover:text-white transition-colors">
              {locale === "en" ? "Privacy Policy" : "Privacybeleid"}
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              {locale === "en" ? "Terms & Conditions" : "Algemene Voorwaarden"}
            </Link>
            <Link href="/cookies" className="hover:text-white transition-colors">
              {locale === "en" ? "Cookie Policy" : "Cookiebeleid"}
            </Link>
            <Link href="/shipping-returns" className="hover:text-white transition-colors">
              {locale === "en"
                ? "Shipping, Returns & Warranty"
                : "Verzending, Retour & Garantie"}
            </Link>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("abs:open-cookie-settings"))
              }
              className="text-left hover:text-white transition-colors cursor-pointer"
            >
              {locale === "en" ? "Cookie Settings" : "Cookie-instellingen"}
            </button>
          </div>
        </div>

        <div className="text-xs space-y-1.5 md:text-right">
          <div className="text-white font-semibold">{settings.shopName}</div>
          <div>{settings.address}</div>
          <div>
            <a
              href={`tel:${settings.phone.replace(/\s+/g, "")}`}
              className="hover:text-white transition-colors"
            >
              {settings.phone}
            </a>
          </div>
          <div>
            <a
              href={`mailto:${settings.email}`}
              className="hover:text-white transition-colors"
            >
              {settings.email}
            </a>
          </div>
          <div className="text-slate-500 pt-1">{settings.openingHours}</div>
          <div className="font-mono text-slate-300">BTW: BE1007381127</div>
          <div className="pt-1">© 2026 {settings.shopName}. {t.footer.rights}</div>
        </div>
      </div>
    </footer>
  );
}
