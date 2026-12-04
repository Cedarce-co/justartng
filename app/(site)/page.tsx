import { HomeExperience } from "@/components/home/HomeExperience";
import { artistImage, artists, artistWorks, listedWorks, site, splitEvents, statusOf, toCard } from "@/lib/content";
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
  const listed = listedWorks();

  return (
    <HomeExperience
      hero={{
        edition: "2.0",
        date: Number.isNaN(start) ? null : heroDate.format(start),
        venue: event ? publicText(event.venue) : null,
        address: event ? publicText(event.address) : null,
        map: event ? safeHttpUrl(event.mapUrl) : null,
        credit: "Olalekan Isiaka  |  with Melody Osagie + Omotosho John",
        onSale: listed.filter((work) => statusOf(work) === "on-sale").length,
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
          // Hues That Heal 1.0 is retired, so no artist has a 1.0 tab.
          firstCollection: [],
        };
      })}
      total={listed.length}
      merchForm={site.merchForm}
    />
  );
}
