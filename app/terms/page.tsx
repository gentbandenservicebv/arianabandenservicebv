import type { Metadata } from "next";
import { LegalPageShell, type LegalSection } from "@/components/LegalPageShell";

export const metadata: Metadata = {
  title: "Algemene Voorwaarden",
  description:
    "Algemene verkoop- en montagevoorwaarden van Ariana Bandenservice voor nieuwe banden, gekeurde 2dehands banden en werkplaatsafspraken.",
  alternates: { canonical: "/terms" },
};

const SECTIONS: LegalSection[] = [
  {
    headingEn: "1. Scope & Applicability",
    headingNl: "1. Toepasselijkheid",
    bodyEn: [
      "These terms apply to all online tire orders, workshop mounting bookings, and services provided by {shopName} ({address}).",
    ],
    bodyNl: [
      "Deze algemene voorwaarden zijn van toepassing op alle online bandenbestellingen, werkplaatsafspraken en diensten van {shopName} ({address}).",
    ],
  },
  {
    headingEn: "2. Prices & Payment",
    headingNl: "2. Prijzen & Betaling",
    bodyEn: [
      "All listed tire prices and workshop mounting rates include Belgian VAT (21%) unless stated otherwise. Mounting fees depend on the tire rim diameter.",
      "Online orders are paid securely via Stripe (Card, Bancontact, iDEAL). Workshop appointments can be settled upon completion unless prepaid online.",
    ],
    bodyNl: [
      "Alle vermelde bandenprijzen en montagetarieven zijn inclusief 21% Belgische btw, tenzij anders vermeld. Het montagetarief wordt bepaald per velgmaat.",
      "Online bestellingen worden veilig betaald via Stripe (Kaart, Bancontact, iDEAL). Werkplaatsafspraken kunnen ter plaatse worden afgerekend na montage, tenzij vooraf online betaald.",
    ],
  },
  {
    headingEn: "3. New & Inspected Used Tires",
    headingNl: "3. Nieuwe & Gekeurde 2dehands Banden",
    bodyEn: [
      "New tires are supplied with full manufacturer warranty. Used tires undergo pressure testing, visual carcass inspection, DOT verification, and laser tread-depth measurement prior to sale.",
      "Please verify your vehicle's required tire size, load index, and speed rating before ordering. Our workshop can advise if you are unsure.",
    ],
    bodyNl: [
      "Nieuwe banden worden geleverd met volledige fabrieksgarantie. 2dehands banden ondergaan voor verkoop een hogedruk-lektest, visuele karkasinspectie, DOT-controle en lasermeting van de profieldiepte.",
      "Controleer altijd de voorgeschreven bandenmaat, draagvermogen- en snelheidsindex van uw voertuig vóór bestelling. Onze werkplaats adviseert u graag bij twijfel.",
    ],
  },
  {
    headingEn: "4. Workshop Appointments & Cancellations",
    headingNl: "4. Werkplaatsafspraken & Annulering",
    bodyEn: [
      "Tires marked as in stock at our workshop can be mounted starting the next business day. Tires ordered from suppliers require lead time before your earliest available appointment date.",
      "You can reschedule or cancel an appointment anytime via the management link in your confirmation email or by calling {phone}.",
    ],
    bodyNl: [
      "Banden die direct op voorraad liggen in onze werkplaats kunnen vanaf de volgende werkdag gemonteerd worden. Bestelbanden via onze leverancier vereisen levertijd voordat uw afspraak kan plaatsvinden.",
      "U kunt uw afspraak kosteloos wijzigen of annuleren via de beheerlink in uw bevestigingsmail of telefonisch via {phone}.",
    ],
  },
  {
    headingEn: "5. Applicable Law",
    headingNl: "5. Toepasselijk Recht",
    bodyEn: [
      "Belgian law applies to all agreements. Any disputes fall under the jurisdiction of the competent courts of West Flanders.",
    ],
    bodyNl: [
      "Op alle overeenkomsten is het Belgisch recht van toepassing. Geschillen vallen onder de bevoegdheid van de rechtbanken van West-Vlaanderen.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPageShell
      eyebrowEn="LEGAL • TERMS"
      eyebrowNl="JURIDISCH • VOORWAARDEN"
      titleEn="Terms & Conditions"
      titleNl="Algemene Voorwaarden"
      updatedEn="Last updated: December 2026"
      updatedNl="Laatst bijgewerkt: december 2026"
      sections={SECTIONS}
    />
  );
}
