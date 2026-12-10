import type { Metadata } from "next";
import { LegalPageShell, type LegalSection } from "@/components/LegalPageShell";

export const metadata: Metadata = {
  title: "Cookiebeleid",
  description:
    "Informatie over functionele en beveiligingscookies die gebruikt worden op de webshop van Ariana Bandenservice.",
  alternates: { canonical: "/cookies" },
};

const SECTIONS: LegalSection[] = [
  {
    headingEn: "1. What Are Cookies & Local Storage?",
    headingNl: "1. Wat zijn cookies & lokale opslag?",
    bodyEn: [
      "Cookies and browser local storage are small files stored on your device so our webshop remembers your shopping cart, language preference (EN/NL), and secure login session.",
    ],
    bodyNl: [
      "Cookies en lokale browseropslag zijn kleine bestanden op uw apparaat waarmee onze webshop uw winkelwagen, taalvoorkeur (NL/EN) en beveiligde inlogsessie onthoudt.",
    ],
  },
  {
    headingEn: "2. Essential Cookies We Use",
    headingNl: "2. Noodzakelijke cookies die wij gebruiken",
    bodyEn: [
      "Authentication Cookies (Better Auth): strictly necessary to keep you signed in to your customer or admin account.",
      "Cart & Preferences (Local Storage): stores your shopping cart items and selected language without tracking you across other websites.",
      "Payment Security Cookies (Stripe): used during checkout to process payments securely and prevent fraud.",
    ],
    bodyNl: [
      "Authenticatiecookies (Better Auth): strikt noodzakelijk om u aangemeld te houden in uw klant- of beheerdersaccount.",
      "Winkelwagen & Voorkeuren (Lokale opslag): bewaart uw winkelwagen en gekozen taal zonder u op andere websites te volgen.",
      "Betaalbeveiligingscookies (Stripe): gebruikt tijdens het afrekenen voor veilige betalingsverwerking en fraudepreventie.",
    ],
  },
  {
    headingEn: "3. Managing Cookies",
    headingNl: "3. Cookies beheren",
    bodyEn: [
      "We do not use third-party advertising or cross-site tracking cookies. You can clear or block cookies in your browser settings at any time, though essential cookies are required for login and checkout.",
    ],
    bodyNl: [
      "Wij plaatsen geen advertentie- of trackingcookies van derden. U kunt cookies op elk moment verwijderen of blokkeren via uw browserinstellingen, al zijn noodzakelijke cookies vereist voor inloggen en afrekenen.",
    ],
  },
];

export default function CookiesPage() {
  return (
    <LegalPageShell
      eyebrowEn="LEGAL • COOKIES"
      eyebrowNl="JURIDISCH • COOKIES"
      titleEn="Cookie Policy"
      titleNl="Cookiebeleid"
      updatedEn="Last updated: December 2026"
      updatedNl="Laatst bijgewerkt: december 2026"
      sections={SECTIONS}
    />
  );
}
