import { formatTireSize, type Tire } from "@/lib/tires";
import type { SiteSettingsData } from "@/lib/settings";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.BETTER_AUTH_URL ||
    "https://arianabandenservice.be";
  return raw.replace(/\/+$/, "");
}

export function buildLocalBusinessJsonLd(settings: SiteSettingsData) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "TireShop",
    name: settings.shopName,
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    image: `${siteUrl}/logo.png`,
    telephone: settings.phone,
    email: settings.email,
    priceRange: "€€",
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: "Ledegem",
      postalCode: "8880",
      addressCountry: "BE",
    },
    areaServed: [
      { "@type": "Country", name: "Belgium" },
      { "@type": "Country", name: "Netherlands" },
    ],
    openingHours: settings.openingHours,
  };
}

export function buildProductJsonLd(tire: Tire) {
  const siteUrl = getSiteUrl();
  const size = formatTireSize(tire);
  const fullName = `${tire.brand} ${tire.model} ${size} ${tire.loadIndex}${tire.speedIndex}`;
  const productUrl = `${siteUrl}/tires/${tire.id}`;
  const images =
    tire.images && tire.images.length > 0
      ? tire.images
      : tire.imageUrl
      ? [tire.imageUrl]
      : [`${siteUrl}/logo.png`];

  const plainDescription = tire.description
    ? tire.description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
    : `${tire.condition === "new" ? "Nieuwe" : "Lasergekeurde 2dehands"} ${tire.brand} ${tire.model} (${size}) band met ${tire.treadDepthMm.toFixed(1)}mm profieldiepte en EU-label ${tire.euLabel.fuel}/${tire.euLabel.wetGrip}/${tire.euLabel.noiseDb}dB.`;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fullName,
    description: plainDescription,
    sku: tire.id,
    ...(tire.ean ? { gtin13: tire.ean } : {}),
    image: images,
    brand: {
      "@type": "Brand",
      name: tire.brand,
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "EUR",
      price: tire.price.toFixed(2),
      availability:
        tire.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition:
        tire.condition === "new"
          ? "https://schema.org/NewCondition"
          : "https://schema.org/UsedCondition",
      seller: {
        "@type": "Organization",
        name: "Ariana Bandenservice",
      },
    },
  };
}

export function buildTireBreadcrumbJsonLd(tire: Tire) {
  const siteUrl = getSiteUrl();
  const size = formatTireSize(tire);
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: tire.condition === "used" ? "2dehands Banden" : "Banden",
        item:
          tire.condition === "used"
            ? `${siteUrl}/used-tires`
            : `${siteUrl}/tires`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${tire.brand} ${tire.model} (${size})`,
        item: `${siteUrl}/tires/${tire.id}`,
      },
    ],
  };
}
