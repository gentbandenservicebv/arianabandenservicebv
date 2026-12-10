export interface SiteSettingsData {
  id: string;
  shopName: string;
  address: string;
  phone: string;
  email: string;
  openingHours: string;
  promoBannerEn: string;
  promoBannerNl: string;
  defaultLocale: "en" | "nl";
  mountingFeePerTire: number;
  mountingFeesByRim: Record<string, number>;
  alignmentFee: number;
  seasonalSwapFee: number;
  singleTireShipping: number;
  freeShippingMinTires: number;
  supplierLeadDays: number;
  appointmentTimeSlots: string[];
  maxBookingsPerSlot: number;
  closedWeekdays: number[];
  enableStripeCheckout: boolean;
  enableAppointments: boolean;
}

export const DEFAULT_MOUNTING_FEES_BY_RIM: Record<string, number> = {
  "13": 15.0,
  "14": 15.0,
  "15": 15.0,
  "16": 17.5,
  "17": 19.5,
  "18": 22.5,
  "19": 25.0,
  "20": 27.5,
  "21": 30.0,
  "22": 32.5,
};

export const DEFAULT_APPOINTMENT_TIME_SLOTS = [
  "09:00",
  "10:30",
  "12:00",
  "13:30",
  "15:00",
  "16:30",
];

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  id: "default",
  shopName: "Ariana Bandenservice",
  address: "Provinciebaan 192, 8880 Ledegem",
  phone: "+32 467 66 21 97",
  email: "info@arianabandenservice.be",
  openingHours: "Mon–Fri: 08:30–18:00 • Sat: 09:00–16:00",
  promoBannerEn:
    "Free delivery from 2 tires • Same-day mounting at Ariana Bandenservice",
  promoBannerNl:
    "Gratis verzending vanaf 2 banden • Directe montage bij Ariana Bandenservice",
  defaultLocale: "en",
  mountingFeePerTire: 17.5,
  mountingFeesByRim: { ...DEFAULT_MOUNTING_FEES_BY_RIM },
  alignmentFee: 59.0,
  seasonalSwapFee: 15.0,
  singleTireShipping: 12.5,
  freeShippingMinTires: 2,
  supplierLeadDays: 3,
  appointmentTimeSlots: [...DEFAULT_APPOINTMENT_TIME_SLOTS],
  maxBookingsPerSlot: 1,
  closedWeekdays: [0],
  enableStripeCheckout: true,
  enableAppointments: true,
};

export function normalizeMountingFeesByRim(
  raw: unknown
): Record<string, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ...DEFAULT_MOUNTING_FEES_BY_RIM };
  }
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const rimKey = k.trim();
    const num = Number(v);
    if (/^\d{2}$/.test(rimKey) && Number.isFinite(num) && num >= 0) {
      result[rimKey] = Math.round(num * 100) / 100;
    }
  }
  return Object.keys(result).length > 0
    ? result
    : { ...DEFAULT_MOUNTING_FEES_BY_RIM };
}

export function normalizeAppointmentTimeSlots(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [...DEFAULT_APPOINTMENT_TIME_SLOTS];
  const valid = Array.from(
    new Set(
      raw
        .map((v) => String(v).trim())
        .filter((v) => /^\d{2}:\d{2}$/.test(v))
    )
  ).sort();
  return valid.length > 0 ? valid : [...DEFAULT_APPOINTMENT_TIME_SLOTS];
}

export function normalizeClosedWeekdays(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [0];
  return Array.from(
    new Set(
      raw
        .map((v) => Number(v))
        .filter((n) => Number.isInteger(n) && n >= 0 && n <= 6)
    )
  ).sort((a, b) => a - b);
}

export function getMountingFeeForRim(
  settings: Pick<SiteSettingsData, "mountingFeePerTire" | "mountingFeesByRim">,
  rimDiameter?: number | null
): number {
  if (rimDiameter !== undefined && rimDiameter !== null) {
    const fee = settings.mountingFeesByRim?.[String(Math.round(rimDiameter))];
    if (typeof fee === "number" && Number.isFinite(fee) && fee >= 0) {
      return fee;
    }
  }
  return settings.mountingFeePerTire;
}
