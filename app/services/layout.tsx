import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Werkplaats & Montage",
  description:
    "Bekijk onze transparante montage- en balanceertarieven per velgmaat (R13–R22+), 3D-uitlijning, seizoenswissel en onze keuring van 2dehands banden.",
  alternates: { canonical: "/services" },
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
