import type { Metadata } from "next";
import { HomeClient } from "@/components/HomeClient";

export const metadata: Metadata = {
  title: "Ariana Bandenservice | Nieuwe & Gekeurde 2dehands Banden Online",
  description:
    "Koop nieuwe A-merk banden en lasergekeurde 2dehands banden bij Ariana Bandenservice in Ledegem. Zoek op bandenmaat, vergelijk EU-labels en boek direct uw montage.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return <HomeClient />;
}
