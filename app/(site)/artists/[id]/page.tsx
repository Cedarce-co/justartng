import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/art/PageHeader";
import { WorksBrowser } from "@/components/art/WorksBrowser";
import { artistImage, artists, artistWorks, getArtist, statusOf, toCard } from "@/lib/content";

export function generateStaticParams() {
  return artists.map((artist) => ({ id: artist.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const artist = getArtist(id);
  if (!artist) return { title: "Artist" };
  return { title: `Artworks by ${artist.name}`, description: `${artist.intro} See every artwork by ${artist.name}, with prices.` };
}

/** Every artwork by one artist, all at once, with filters. */
export default async function ArtistWorksPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ collection?: string; status?: string }> }) {
  const { id } = await params;
  const artist = getArtist(id);
  if (!artist) notFound();
  const { collection, status } = await searchParams;
  const list = artistWorks(artist);
  const image = artistImage(artist);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 sm:px-8 lg:pb-20">
      <PageHeader
        eyebrow={`${artist.role} · All artworks`}
        title={artist.displayName}
        image={image ? { src: image.src, alt: image.alt } : null}
        accent={artist.accent}
        back={{ href: `/#artist-${artist.id}`, label: "Back" }}
        stats={[
          { label: "Artworks", value: list.length },
          { label: "On sale", value: list.filter((work) => statusOf(work) === "on-sale").length },
          { label: "Sold", value: list.filter((work) => statusOf(work) === "sold").length },
        ].filter((stat) => stat.value > 0)}
      >
        {artist.intro}
      </PageHeader>
      <WorksBrowser cards={list.map(toCard)} initial={{ collection, status }} />
    </div>
  );
}
