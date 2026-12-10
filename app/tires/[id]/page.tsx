import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { TIRES_CATALOG, formatTireSize } from "@/lib/tires";
import { getTireById } from "@/lib/get-tire";
import { buildProductJsonLd, buildTireBreadcrumbJsonLd } from "@/lib/seo";
import { TireDetailClient } from "@/components/TireDetailClient";

export function generateStaticParams() {
  return TIRES_CATALOG.map((tire) => ({ id: tire.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const tire = await getTireById(id);

  if (!tire) {
    return {
      title: "Band niet gevonden",
      robots: { index: false, follow: false },
    };
  }

  const size = formatTireSize(tire);
  const conditionLabel = tire.condition === "new" ? "Nieuw" : "2dehands";
  const title = `${tire.brand} ${tire.model} ${size} ${tire.loadIndex}${tire.speedIndex} (${conditionLabel})`;
  const description = `Koop ${conditionLabel.toLowerCase()} ${tire.brand} ${tire.model} (${size}) voor €${tire.price.toFixed(2)} bij Ariana Bandenservice. ${tire.treadDepthMm.toFixed(1)}mm profiel, EU-label ${tire.euLabel.fuel}/${tire.euLabel.wetGrip}/${tire.euLabel.noiseDb}dB. Snelle levering of montage in Ledegem.`;
  const image = tire.images?.[0] || tire.imageUrl || "/logo.png";

  return {
    title,
    description,
    alternates: { canonical: `/tires/${tire.id}` },
    openGraph: {
      type: "website",
      title,
      description,
      images: [{ url: image, alt: `${tire.brand} ${tire.model}` }],
    },
  };
}

async function TireDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tire = await getTireById(id);

  if (!tire) {
    notFound();
  }

  const productJsonLd = buildProductJsonLd(tire);
  const breadcrumbJsonLd = buildTireBreadcrumbJsonLd(tire);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
      <TireDetailClient tire={tire} />
    </>
  );
}

export default function TireDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-sm text-slate-500">
          Loading tire details...
        </div>
      }
    >
      <TireDetailContent params={params} />
    </Suspense>
  );
}
