import artistsJson from "@/content/artists.json";
import collectionsJson from "@/content/collections.json";
import eventsJson from "@/content/events.json";
import siteJson from "@/content/site.json";
import worksJson from "@/content/works.json";
import type { ArtCard, SaleStatus } from "@/lib/art";

export type Work = {
  slug: string;
  title: string;
  artist: string;
  year: string;
  medium: string;
  size: string;
  writeup: string;
  image: string;
  alt: string;
  imageWidth: number;
  imageHeight: number;
  widthM: number;
  heightM: number;
  /** "on-sale" (or left out), "reserved" or "sold". See lib/art.ts. */
  status?: SaleStatus;
  /** In naira. Left out: "Price on request". */
  price?: number;
};

export type Artist = {
  id: string;
  name: string;
  displayName: string;
  role: string;
  title: string;
  location: string;
  intro: string;
  bio: string;
  quote: string;
  portrait: { src: string; width: number; height: number; alt: string } | null;
  /** A painting to stand in for a portrait, by slug. */
  cover?: string;
  instagram: string;
  accent: string;
};

/** Hues That Heal 1.0 and 2.0. `works` lists slugs in order. */
export type Collection = {
  id: string;
  name: string;
  subtitle: string;
  year: string;
  intro: string;
  works: string[];
};

export type GalleryEvent = {
  slug: string;
  title: string;
  startsAt: string;
  endsAt: string;
  venue: string;
  address: string;
  mapUrl: string;
  description: string;
  capacity: number;
  registrationOpen: boolean;
};

export type SocialLink = { label: string; url: string };

export type SiteContent = {
  artist: string;
  exhibition: string;
  brand: string;
  tagline: string;
  description: string;
  intro: string;
  bio: string;
  statement: string;
  artistWord: string;
  email: string;
  socials: SocialLink[];
  /** The short form behind every Buy button. */
  interestForm: string;
  /** The Hues That Heal merch store waiting list. */
  merchForm: string;
};

export const works = worksJson as Work[];
export const artists = artistsJson as Artist[];
export const collections = collectionsJson as Collection[];
export const events = eventsJson as GalleryEvent[];
export const site = siteJson as SiteContent;

export function getWork(slug: string) {
  return works.find((work) => work.slug === slug) ?? null;
}

export function getArtist(id: string) {
  return artists.find((artist) => artist.id === id) ?? null;
}

export function getEvent(slug: string) {
  return events.find((event) => event.slug === slug) ?? null;
}

export function artistOf(work: Pick<Work, "artist">) {
  return artists.find((artist) => artist.name === work.artist) ?? null;
}

/** Collections no longer shown on the site. Hues That Heal 1.0 was retired at Lekan's request. */
const RETIRED_COLLECTIONS = ["hues-1"];

/**
 * Whether a painting is shown in the lists on the site.
 * Paintings from retired collections are left out; their pages still open from old links.
 */
export function isListed(work: Work) {
  const collection = collectionOf(work);
  return !(collection && RETIRED_COLLECTIONS.includes(collection.id));
}

/** Every painting shown in the lists on the site. */
export function listedWorks() {
  return works.filter(isListed);
}

/** An artist's works: the newest collection first, then the first collection. */
export function artistWorks(artist: Artist) {
  const mine = works.filter((work) => work.artist === artist.name && isListed(work));
  const rank = (work: Work) => {
    const index = collections.findIndex((collection) => collection.works.includes(work.slug));
    return index < 0 ? collections.length : index;
  };
  return mine
    .map((work, index) => ({ work, index }))
    .sort((a, b) => rank(a.work) - rank(b.work) || a.index - b.index)
    .map(({ work }) => work);
}

export function collectionOf(work: Pick<Work, "slug">) {
  return collections.find((collection) => collection.works.includes(work.slug)) ?? null;
}

export function getCollection(id: string) {
  return collections.find((collection) => collection.id === id) ?? null;
}

export function statusOf(work: Pick<Work, "status">): SaleStatus {
  return work.status === "sold" || work.status === "reserved" ? work.status : "on-sale";
}

export function isSold(work: Pick<Work, "status">) {
  return statusOf(work) === "sold";
}

/** The lighter copy of a painting's image, made for cards and thumbnails. */
export function thumbUrl(image: string) {
  return image.replace(/\.webp$/, "-std.webp");
}

/** A painting's card details, ready to send to the browser. */
export function toCard(work: Work): ArtCard {
  const artist = artistOf(work);
  const collection = collectionOf(work);
  return {
    slug: work.slug,
    title: work.title,
    artist: work.artist,
    artistId: artist?.id ?? "",
    thumb: thumbUrl(work.image),
    width: work.imageWidth,
    height: work.imageHeight,
    alt: work.alt,
    status: statusOf(work),
    price: typeof work.price === "number" ? work.price : null,
    collection: collection?.name ?? null,
    collectionId: collection?.id ?? null,
    year: work.year,
  };
}

/** The image that represents an artist: their portrait, or one of their paintings. */
export function artistImage(artist: Artist) {
  if (artist.portrait) return { ...artist.portrait, painting: false };
  const work = (artist.cover && getWork(artist.cover)) || artistWorks(artist)[0];
  if (!work) return null;
  return { src: thumbUrl(work.image), width: work.imageWidth, height: work.imageHeight, alt: work.alt, painting: true };
}

function eventTime(event: GalleryEvent) {
  const time = Date.parse(event.startsAt);
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time;
}

export function splitEvents(now = Date.now()) {
  const upcoming: GalleryEvent[] = [];
  const past: GalleryEvent[] = [];
  for (const event of events) {
    const end = Date.parse(event.endsAt || event.startsAt);
    if (!Number.isNaN(end) && end < now) past.push(event);
    else upcoming.push(event);
  }
  upcoming.sort((a, b) => eventTime(a) - eventTime(b));
  past.sort((a, b) => eventTime(b) - eventTime(a));
  return { upcoming, past };
}

export function workMeta(work: Pick<Work, "medium" | "size">) {
  return [work.medium, work.size].filter(Boolean).join(", ");
}
