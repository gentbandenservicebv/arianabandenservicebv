import type { Metadata } from "next";
import { LegalPageShell, type LegalSection } from "@/components/LegalPageShell";

export const metadata: Metadata = {
  title: "Verzending, Retour & Garantie",
  description:
    "Informatie over verzendkosten, gratis levering vanaf 2 banden, 14 dagen herroepingsrecht en garantie bij Ariana Bandenservice.",
  alternates: { canonical: "/shipping-returns" },
};

const SECTIONS: LegalSection[] = [
  {
    headingEn: "1. Shipping & Delivery (Belgium & Netherlands)",
    headingNl: "1. Verzending & Levering (België & Nederland)",
    bodyEn: [
      "Orders of {freeMinTires} or more tires qualify for FREE home delivery. For a single-tire delivery order, a flat shipping fee of {singleShipping} applies.",
      "Workshop pickup and mounting at {address} always has €0 shipping.",
    ],
    bodyNl: [
      "Bestellingen vanaf {freeMinTires} banden worden GRATIS thuisbezorgd. Voor een levering van 1 band rekenen wij {singleShipping} verzendkosten.",
      "Afhalen of montage in onze werkplaats te {address} is altijd zonder verzendkosten.",
    ],
  },
  {
    headingEn: "2. 14-Day Right of Withdrawal (Returns)",
    headingNl: "2. 14 Dagen Herroepingsrecht (Retourneren)",
    bodyEn: [
      "For online delivery orders, consumers have a 14-day statutory right of withdrawal from the day of delivery, provided the tires are unused, unmounted, and in their original condition.",
      "To initiate a return, email {email} with your order number. Once mounted onto rims or driven on the road, tires cannot be returned under the right of withdrawal.",
    ],
    bodyNl: [
      "Voor online bezorgbestellingen geldt het wettelijke herroepingsrecht van 14 dagen na ontvangst, mits de banden ongebruikt, ongemonteerd en in originele staat verkeren.",
      "Meld uw retour aan via {email} met uw bestelnummer. Banden die eenmaal op een velg zijn gemonteerd of bereden zijn, kunnen niet worden geretourneerd.",
    ],
  },
  {
    headingEn: "3. Warranty on New & Inspected Used Tires",
    headingNl: "3. Garantie op Nieuwe & 2dehands Banden",
    bodyEn: [
      "New tires carry full manufacturer warranty against manufacturing defects. Inspected used tires are guaranteed leak-free and structurally sound upon delivery and mounting.",
      "If you notice any issue after mounting at our workshop, contact us immediately at {phone} or {email} so we can inspect and resolve it.",
    ],
    bodyNl: [
      "Nieuwe banden hebben volledige fabrieksgarantie op productiefouten. Gekeurde 2dehands banden zijn bij levering en montage gegarandeerd lekvrij en structureel in orde.",
      "Ervaart u een probleem na montage in onze werkplaats? Neem direct contact op via {phone} of {email} voor controle en oplossing.",
    ],
  },
];

export default function ShippingReturnsPage() {
  return (
    <LegalPageShell
      eyebrowEn="LEGAL • DELIVERY & RETURNS"
      eyebrowNl="JURIDISCH • LEVERING & RETOUR"
      titleEn="Shipping, Returns & Warranty"
      titleNl="Verzending, Retour & Garantie"
      updatedEn="Last updated: December 2026"
      updatedNl="Laatst bijgewerkt: december 2026"
      sections={SECTIONS}
    />
  );
}
