export type BrandTier = "premium" | "midrange" | "budget";

export interface BrandItem {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  tier: BrandTier;
  country: string | null;
  description: string | null;
  featured: boolean;
  sortOrder: number;
  tireCount?: number;
}

export function slugifyBrand(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const DEFAULT_BRANDS: Omit<BrandItem, "tireCount">[] = [
  {
    id: "brand-michelin",
    name: "Michelin",
    slug: "michelin",
    logoUrl: null,
    tier: "premium",
    country: "France",
    description:
      "World-leading tire manufacturer known for longevity, wet-weather safety, and low rolling resistance.",
    featured: true,
    sortOrder: 1,
  },
  {
    id: "brand-continental",
    name: "Continental",
    slug: "continental",
    logoUrl: null,
    tier: "premium",
    country: "Germany",
    description:
      "German engineering delivering top braking performance in both summer and winter conditions.",
    featured: true,
    sortOrder: 2,
  },
  {
    id: "brand-bridgestone",
    name: "Bridgestone",
    slug: "bridgestone",
    logoUrl: null,
    tier: "premium",
    country: "Japan",
    description:
      "Precision Japanese touring and performance tires with strong durability and wet grip.",
    featured: true,
    sortOrder: 3,
  },
  {
    id: "brand-goodyear",
    name: "Goodyear",
    slug: "goodyear",
    logoUrl: null,
    tier: "premium",
    country: "USA",
    description:
      "Trusted all-season and summer tire innovator with quiet ride comfort and high mileage.",
    featured: true,
    sortOrder: 4,
  },
  {
    id: "brand-pirelli",
    name: "Pirelli",
    slug: "pirelli",
    logoUrl: null,
    tier: "premium",
    country: "Italy",
    description:
      "High-performance and OEM-homologated tires engineered for sporty handling and control.",
    featured: true,
    sortOrder: 5,
  },
  {
    id: "brand-hankook",
    name: "Hankook",
    slug: "hankook",
    logoUrl: null,
    tier: "midrange",
    country: "South Korea",
    description:
      "Strong value-to-performance ratio with modern tread compounds and EV-ready options.",
    featured: true,
    sortOrder: 6,
  },
  {
    id: "brand-vredestein",
    name: "Vredestein",
    slug: "vredestein",
    logoUrl: null,
    tier: "midrange",
    country: "Netherlands",
    description:
      "European all-season specialist combining Giugiaro-inspired tread design with reliable grip.",
    featured: true,
    sortOrder: 7,
  },
  {
    id: "brand-kumho",
    name: "Kumho",
    slug: "kumho",
    logoUrl: null,
    tier: "budget",
    country: "South Korea",
    description:
      "Dependable everyday tires offering balanced comfort and wet-road safety at an accessible price.",
    featured: true,
    sortOrder: 8,
  },
];
