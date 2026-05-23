import raw from "@/data/listings.json";
import catBung from "@/assets/cat-bungalow.jpg";
import catPlot from "@/assets/cat-plot.jpg";
import catFlat from "@/assets/cat-flat.jpg";
import catComm from "@/assets/cat-commercial.jpg";
import hero from "@/assets/hero-belagavi.jpg";

export type Listing = {
  sn: string | null;
  type: string | null;
  area: string | null;
  size: string | null;
  price: string | null;
  legal: string | null;
  direction: string | null;
  additional: string | null;
  landmark: string | null;
  date: string | null;
  type_norm: string;
  area_norm: string;
  price_val: number | null;
  price_unit: string | null;
};

export const listings = raw as Listing[];

export function listingId(l: Listing, i: number) {
  return `${i}-${(l.type_norm || "x").toLowerCase().replace(/\s+/g, "-")}-${(l.area_norm || "x").toLowerCase().replace(/\s+/g, "-")}`;
}

export function formatPrice(l: Listing): string {
  if (!l.price) return "Price on request";
  return l.price.replace(/\s+/g, " ").trim();
}

export function formatINR(n: number | null): string {
  if (!n) return "—";
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)} L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

export const allAreas = Array.from(new Set(listings.map((l) => l.area_norm).filter(Boolean))).sort();
export const allTypes = Array.from(new Set(listings.map((l) => l.type_norm).filter(Boolean))).sort();

export function areaCounts() {
  const m = new Map<string, number>();
  listings.forEach((l) => m.set(l.area_norm, (m.get(l.area_norm) || 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export function typeCounts() {
  const m = new Map<string, number>();
  listings.forEach((l) => m.set(l.type_norm, (m.get(l.type_norm) || 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
