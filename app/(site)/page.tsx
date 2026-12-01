import { HomeExperience } from "@/components/home/HomeExperience";
import { artistImage, artists, artistWorks, collections, getWork, splitEvents, statusOf, thumbUrl, toCard, works } from "@/lib/content";
import { publicText, safeHttpUrl } from "@/lib/format";

const heroDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Lagos",
});

export default function HomePage() {
  // Hues That Heal 2.0: kept on the hero, as the exhibition these works come from.
  const { upcoming, past } = splitEvents();
  const event = upcoming[0] ?? past[0];
  const start = event ? Date.parse(event.startsAt) : Number.NaN;

  return (
    <HomeExperience
      hero={{
        edition: "2.0",
        date: Number.isNaN(start) ? null : heroDate.format(start),
        venue: event ? publicText(event.venue) : null,
        address: event ? publicText(event.address) : null,
        map: event ? safeHttpUrl(event.mapUrl) : null,
        credit: "Olalekan Isiaka  |  with Melody Osagie + Omotosho John",
        onSale: works.filter((work) => statusOf(work) === "on-sale").length,
      }}
      artists={artists.map((artist) => {
        const list = artistWorks(artist);
        return {
          id: artist.id,
          name: artist.name,
          displayName: artist.displayName,
          role: artist.role,
          title: artist.title,
          location: artist.location,
          intro: artist.intro,
          bio: artist.bio.split(/\n\s*\n/).filter(Boolean),
          quote: artist.quote,
          instagram: safeHttpUrl(artist.instagram) ?? "",
          accent: artist.accent,
          image: artistImage(artist),
          cards: list.map(toCard),
          firstCollection: list.filter((work) => collections.find((item) => item.id === "hues-1")?.works.includes(work.slug)).map(toCard),
        };
      })}
      collections={collections.map((collection) => {
        const list = collection.works.map(getWork).filter((work) => work !== null);
        return {
          id: collection.id,
          name: collection.name,
          subtitle: collection.subtitle,
          year: collection.year,
          intro: collection.intro,
          count: list.length,
          onSale: list.filter((work) => statusOf(work) === "on-sale").length,
          covers: list.slice(0, 3).map((work) => ({ src: thumbUrl(work.image), alt: work.alt })),
        };
      })}
      total={works.length}
    />
  );
}
