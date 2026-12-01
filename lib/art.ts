/*
 * Artwork labels and prices, safe to use in the browser (no content files are imported here).
 *
 * To change whether a painting is for sale, set its "status" in content/works.json:
 *   "on-sale"   On sale: the original can be bought (also used when "status" is left out)
 *   "reserved"  Reserved: someone is in the middle of buying it
 *   "sold"      Sold: the original has found a home; prints are still offered
 * Prices are in naira, as plain numbers: "price": 2500000. Leave "price" out to show "Price on request".
 */

export type SaleStatus = "on-sale" | "reserved" | "sold";

export const STATUS: Record<SaleStatus, { label: string; dot: string; chip: string; buy: string; note: string }> = {
  "on-sale": {
    label: "On sale",
    dot: "bg-[#3dd68c]",
    chip: "border-[#3dd68c]/50 bg-[#05261a]/85 text-[#8ff0bf]",
    buy: "Buy this artwork",
    note: "The original is available.",
  },
  reserved: {
    label: "Reserved",
    dot: "bg-[#f5b82e]",
    chip: "border-[#f5b82e]/50 bg-[#2b1f05]/85 text-[#f7d27a]",
    buy: "Ask about this artwork",
    note: "The original is reserved. Ask to join the waiting list, or buy a print.",
  },
  sold: {
    label: "Sold",
    dot: "bg-[#e5484d]",
    chip: "border-[#e5484d]/50 bg-[#2e0a0c]/85 text-[#ff9b9e]",
    buy: "Buy a print",
    note: "The original has found a home. Prints are available.",
  },
};

export const STATUS_ORDER: SaleStatus[] = ["on-sale", "reserved", "sold"];

/** Everything a card needs about a painting: small enough to send to the browser. */
export type ArtCard = {
  slug: string;
  title: string;
  artist: string;
  artistId: string;
  /** The lighter image, for cards. */
  thumb: string;
  width: number;
  height: number;
  alt: string;
  status: SaleStatus;
  price: number | null;
  /** The collection's short label, e.g. "Hues That Heal 1.0". */
  collection: string | null;
  collectionId: string | null;
  year: string;
};

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

/** "₦2,500,000", or null when there's no price yet. */
export function formatPrice(price: number | null | undefined) {
  return typeof price === "number" && price > 0 ? naira.format(price) : null;
}

/** What to show where the price goes. */
export function priceLine(card: Pick<ArtCard, "price" | "status">) {
  if (card.status === "sold") return "Prints available";
  return formatPrice(card.price) ?? "Price on request";
}

export function artworkHref(slug: string) {
  return `/works/${slug}`;
}

export function artistHref(id: string) {
  return `/artists/${id}`;
}
