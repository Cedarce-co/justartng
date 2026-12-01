import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkDetail } from "@/components/art/WorkDetail";
import { formatPrice } from "@/lib/art";
import { artistOf, artistWorks, collectionOf, getWork, site, statusOf, toCard, works } from "@/lib/content";

export function generateStaticParams() {
  return works.map((work) => ({ slug: work.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) return { title: "Artwork" };
  const price = statusOf(work) === "on-sale" ? formatPrice(work.price) : null;
  const description = `${work.title} by ${work.artist}${price ? `, ${price}` : ""}. ${work.writeup}`.slice(0, 160);
  return {
    title: `${work.title} by ${work.artist}`,
    description,
    openGraph: { title: `${work.title} by ${work.artist}`, description, images: [work.image] },
  };
}

/** One page for every artwork: its painting, label, price, story and Buy button, then more by the artist. */
export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) notFound();
  const artist = artistOf(work);
  const list = artist ? artistWorks(artist) : [work];
  const index = list.findIndex((item) => item.slug === work.slug);
  const previous = index > 0 ? list[index - 1].slug : null;
  const next = index >= 0 && index < list.length - 1 ? list[index + 1].slug : null;
  // The rest of the artist's works, starting after this one so each page suggests something new.
  const more = [...list.slice(index + 1), ...list.slice(0, Math.max(index, 0))].map(toCard);

  return (
    <WorkDetail
      work={{
        slug: work.slug,
        title: work.title,
        artist: work.artist,
        artistId: artist?.id ?? "",
        artistRole: artist ? `${artist.role} · ${artist.title}` : "",
        artistAccent: artist?.accent ?? "#f5d08a",
        year: work.year,
        medium: work.medium,
        size: work.size,
        writeup: work.writeup,
        image: work.image,
        alt: work.alt,
        width: work.imageWidth,
        height: work.imageHeight,
        status: statusOf(work),
        price: typeof work.price === "number" ? work.price : null,
        collection: collectionOf(work)?.name ?? null,
      }}
      buyUrl={site.interestForm}
      more={more}
      previous={previous}
      next={next}
      total={list.length}
    />
  );
}
