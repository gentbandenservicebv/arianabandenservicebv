import type { Metadata } from "next";
import { LegalPageShell, type LegalSection } from "@/components/LegalPageShell";

export const metadata: Metadata = {
  title: "Privacybeleid (AVG / GDPR)",
  description:
    "Lees hoe Ariana Bandenservice uw persoonsgegevens verwerkt bij bestellingen, montageafspraken en klantaccounts.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS: LegalSection[] = [
  {
    headingEn: "1. Data Controller",
    headingNl: "1. Verwerkingsverantwoordelijke",
    bodyEn: [
      "{shopName}, located at {address}, is responsible for processing personal data collected through this webshop and our workshop appointment system.",
      "For any privacy questions, contact us at {email} or {phone}.",
    ],
    bodyNl: [
      "{shopName}, gevestigd te {address}, is verantwoordelijk voor de verwerking van persoonsgegevens via deze webshop en ons afsprakensysteem.",
      "Voor vragen over privacy kunt u contact opnemen via {email} of {phone}.",
    ],
  },
  {
    headingEn: "2. Personal Data We Collect",
    headingNl: "2. Welke persoonsgegevens verzamelen wij",
    bodyEn: [
      "Account & Order Data: name, email address, phone number, delivery address, and optional vehicle license plate or model when you register, order tires, or book a workshop appointment.",
      "Payment Data: online payments are processed securely by Stripe. We do not store full credit/debit card numbers on our servers.",
      "Communication Data: messages sent via our contact form and verification/appointment status emails sent via Resend.",
    ],
    bodyNl: [
      "Account- & Bestelgegevens: naam, e-mailadres, telefoonnummer, afleveradres en optioneel kenteken of voertuigmodel bij registratie, bestelling of het boeken van een montageafspraak.",
      "Betaalgegevens: online betalingen worden veilig verwerkt door Stripe. Wij slaan geen volledige kaartnummers op onze eigen servers op.",
      "Communicatiegegevens: berichten via ons contactformulier en verificatie- of afspraakmails via Resend.",
    ],
  },
  {
    headingEn: "3. Purpose & Legal Basis",
    headingNl: "3. Doeleinden & Rechtsgrond",
    bodyEn: [
      "We process your data solely to fulfill tire orders, schedule and manage workshop mounting appointments, verify email ownership, comply with Belgian accounting obligations, and respond to customer inquiries.",
    ],
    bodyNl: [
      "Wij verwerken uw gegevens uitsluitend om bandenbestellingen uit te voeren, werkplaatsafspraken te plannen en te beheren, e-mailadressen te verifiëren, te voldoen aan Belgische boekhoudverplichtingen en uw vragen te beantwoorden.",
    ],
  },
  {
    headingEn: "4. Retention & Your Rights (GDPR)",
    headingNl: "4. Bewaartermijn & Uw Rechten (AVG / GDPR)",
    bodyEn: [
      "Order and invoice records are kept for the statutory 7-year Belgian accounting period. Account and appointment data are retained while your account is active or until you request deletion.",
      "Under GDPR, you have the right to access, correct, export, or request deletion of your personal data by emailing {email}.",
    ],
    bodyNl: [
      "Factuur- en bestelgegevens worden bewaard conform de wettelijke Belgische bewaartermijn van 7 jaar. Account- en afspraakgegevens worden bewaard zolang uw account actief is of totdat u om verwijdering verzoekt.",
      "Volgens de AVG (GDPR) heeft u recht op inzage, correctie, overdracht of verwijdering van uw persoonsgegevens via {email}.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPageShell
      eyebrowEn="LEGAL • GDPR"
      eyebrowNl="JURIDISCH • AVG / GDPR"
      titleEn="Privacy Policy"
      titleNl="Privacybeleid"
      updatedEn="Last updated: December 2026"
      updatedNl="Laatst bijgewerkt: december 2026"
      sections={SECTIONS}
    />
  );
}
