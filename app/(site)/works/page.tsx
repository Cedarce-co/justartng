import type { Metadata } from "next";
import { PageHeader } from "@/components/art/PageHeader";
import { WorksBrowser } from "@/components/art/WorksBrowser";
import { artists, artistWorks, statusOf, toCard, works } from "@/lib/content";

export const metadata: Metadata = {
  title: "Artworks",
  description: "Every artwork from Hues That Heal 1.0 and 2.0, by Olalekan “Swanky” Isiaka, Melody Osagie and Omotosho John. Originals and prints, with prices.",
};

/** All artworks by every artist, with filters for artist, collection and sale status. */
export default async function WorksPage({ searchParams }: { searchParams: Promise<{ artist?: string; collection?: string; status?: string }> }) {
  const { artist, collection, status } = await searchParams;
  const ordered = artists.flatMap((item) => artistWorks(item));
  // Anything not linked to a listed artist still shows, at the end.
  const rest = works.filter((work) => !ordered.includes(work));
  const cards = [...ordered, ...rest].map(toCard);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 sm:px-8 lg:pb-20">
      <PageHeader
        eyebrow="Hues That Heal · The collection"
        title="All artworks"
        stats={[
          { label: "Artworks", value: works.length },
          { label: "On sale", value: works.filter((work) => statusOf(work) === "on-sale").length },
          { label: "Artists", value: artists.length },
        ]}
      >
        Original paintings and drawings of faith, love and hope from Hues That Heal 1.0 and 2.0. Choose one to read its story and collect it.
      </PageHeader>
      <WorksBrowser cards={cards} artists={artists.map((item) => ({ id: item.id, name: item.name }))} initial={{ artist, collection, status }} showArtist />
    </div>
  );
}
