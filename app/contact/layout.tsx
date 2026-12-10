import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Werkplaats",
  description:
    "Neem contact op met Ariana Bandenservice in Ledegem voor bandenadvies, voorraad van 2dehands banden of een montageafspraak.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
