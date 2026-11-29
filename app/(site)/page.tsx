import { HomeExperience } from "@/components/home/HomeExperience";
import { getRoom, isSold, isStudioOpen, mainRoom, roomWorks, rooms, site, splitEvents, studioHref, studioOpensAt, textureUrl } from "@/lib/content";
import { formatWhen, publicText, safeHttpUrl } from "@/lib/format";

// Re-check every few minutes, so the studio buttons unlock on the opening day.
export const revalidate = 300;

const heroDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Lagos",
});
const heroTime = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Africa/Lagos",
});

function artistDetails() {
  const instagram = site.socials.find((link) => link.label.toLowerCase() === "instagram");
  const url = instagram ? safeHttpUrl(instagram.url) : null;
  const handle = url ? `@${new URL(url).pathname.replace(/\//g, "")}` : null;
  return {
    bio: (publicText(site.bio) ?? "").split(/\n\s*\n/).filter(Boolean),
    instagram: url && handle ? { handle, url } : null,
  };
}

/** Hues That Heal 1.0, for its own section on the home page. */
function firstCollection() {
  const room = getRoom("hues-1");
  if (!room) return null;
  const list = roomWorks(room);
  return {
    name: room.name,
    href: studioHref(room),
    count: list.length,
    sold: list.filter(isSold).length,
  };
}

export default function HomePage() {
  // The exhibition day itself: once it has started it counts as past, but its details still belong on the page.
  const { upcoming, past } = splitEvents();
  const next = upcoming[0] ?? past[0];
  const start = next ? Date.parse(next.startsAt) : Number.NaN;
  const hasStart = !Number.isNaN(start);

  return (
    <HomeExperience
      hero={{
        edition: "2.0",
        date: hasStart ? heroDate.format(start) : null,
        time: hasStart ? `Doors open ${heroTime.format(start)} WAT` : null,
        venue: next ? publicText(next.venue) : null,
        address: next ? publicText(next.address) : null,
        map: next ? safeHttpUrl(next.mapUrl) : null,
        credit: "Olalekan Isiaka  |  with Melody Osagie + Omotosho John",
      }}
      artist={artistDetails()}
      studio={{
        count: mainRoom.works.length,
        room: mainRoom.name,
        subtitle: mainRoom.subtitle,
        open: isStudioOpen(),
        opensAt: studioOpensAt(),
        rooms: rooms.map((room) => {
          const [first] = roomWorks(room);
          return {
            id: room.id,
            name: room.name,
            subtitle: room.subtitle,
            href: studioHref(room),
            count: room.works.length,
            // The room's first painting, as the cover of its card.
            cover: first ? { src: textureUrl(first.image, "standard"), width: first.imageWidth, height: first.imageHeight } : null,
          };
        }),
      }}
      event={
        next
          ? {
              title: next.title,
              startsAt: hasStart ? next.startsAt : null,
              when: formatWhen(next),
              venue: publicText(next.venue),
              address: publicText(next.address),
              description: publicText(next.description),
              map: safeHttpUrl(next.mapUrl),
            }
          : null
      }
      firstCollection={firstCollection()}
    />
  );
}
