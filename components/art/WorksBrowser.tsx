"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMemo, useState } from "react";
import { ArtTile } from "@/components/art/ArtTile";
import { STATUS, STATUS_ORDER, type ArtCard, type SaleStatus } from "@/lib/art";

type Option = { id: string; label: string; count: number };

function Chips({ name, options, value, onChange }: { name: string; options: Option[]; value: string; onChange: (id: string) => void }) {
  return (
    <div role="radiogroup" aria-label={name} className="flex shrink-0 gap-1.5">
      {options.map((option) => {
        const on = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(option.id)}
            className={`relative inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition-colors ${
              on ? "text-[#1a140c]" : "text-white/75 hover:text-white"
            }`}
          >
            {on && (
              <motion.span
                layoutId={`chip-${name}`}
                className="absolute inset-0 rounded-full bg-[#f5d08a]"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                aria-hidden="true"
              />
            )}
            {!on && <span className="absolute inset-0 rounded-full border border-white/15" aria-hidden="true" />}
            <span className="relative">{option.label}</span>
            <span className={`relative rounded-full px-1.5 text-[11px] leading-5 ${on ? "bg-[#1a140c]/15" : "bg-white/10"}`}>{option.count}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * A wall of paintings with filters: by artist, collection and sale status.
 * The filters sit in a row that scrolls sideways on phones and stays under the header while you browse.
 */
export function WorksBrowser({
  cards,
  artists = [],
  initial = {},
  showArtist = false,
}: {
  cards: ArtCard[];
  /** Offer an artist filter (the all-artworks page). */
  artists?: { id: string; name: string }[];
  initial?: { artist?: string; collection?: string; status?: string };
  showArtist?: boolean;
}) {
  const reduced = useReducedMotion();
  const [artist, setArtist] = useState(artists.some((item) => item.id === initial.artist) ? initial.artist! : "all");
  const [collection, setCollection] = useState(cards.some((card) => card.collectionId === initial.collection) ? initial.collection! : "all");
  const [status, setStatus] = useState(STATUS_ORDER.includes(initial.status as SaleStatus) ? initial.status! : "all");

  const byArtist = artist === "all" ? cards : cards.filter((card) => card.artistId === artist);
  const byCollection = collection === "all" ? byArtist : byArtist.filter((card) => card.collectionId === collection);
  const shown = status === "all" ? byCollection : byCollection.filter((card) => card.status === status);

  const artistOptions: Option[] = [{ id: "all", label: "All artists", count: cards.length }, ...artists.map((item) => ({ id: item.id, label: item.name, count: cards.filter((card) => card.artistId === item.id).length }))];

  const collectionOptions = useMemo(() => {
    const seen = new Map<string, Option>();
    for (const card of byArtist) {
      if (!card.collectionId || !card.collection) continue;
      const option = seen.get(card.collectionId) ?? { id: card.collectionId, label: card.collection, count: 0 };
      option.count += 1;
      seen.set(card.collectionId, option);
    }
    return [{ id: "all", label: "All collections", count: byArtist.length }, ...seen.values()];
  }, [byArtist]);

  const statusOptions: Option[] = [
    { id: "all", label: "Any status", count: byCollection.length },
    ...STATUS_ORDER.map((id) => ({ id, label: STATUS[id].label, count: byCollection.filter((card) => card.status === id).length })).filter((option) => option.count > 0),
  ];

  // Keep the address in step, so a filtered view can be shared.
  const remember = (next: { artist?: string; collection?: string; status?: string }) => {
    const params = new URLSearchParams();
    const values = { artist, collection, status, ...next };
    for (const [key, value] of Object.entries(values)) if (value !== "all" && (key !== "artist" || artists.length > 0)) params.set(key, value);
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };

  const key = `${artist}|${collection}|${status}`;

  return (
    <div>
      <div className="sticky top-[3.75rem] z-20 -mx-5 border-b border-white/10 bg-[#06102e]/85 px-5 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:top-[4.25rem]">
        <div className="no-scrollbar flex gap-4 overflow-x-auto">
          {artists.length > 0 && (
            <Chips
              name="Artist"
              options={artistOptions}
              value={artist}
              onChange={(id) => {
                setArtist(id);
                setCollection("all");
                remember({ artist: id, collection: "all" });
              }}
            />
          )}
          {collectionOptions.length > 2 && (
            <Chips
              name="Collection"
              options={collectionOptions}
              value={collection}
              onChange={(id) => {
                setCollection(id);
                remember({ collection: id });
              }}
            />
          )}
          <Chips
            name="Status"
            options={statusOptions}
            value={status}
            onChange={(id) => {
              setStatus(id);
              remember({ status: id });
            }}
          />
        </div>
      </div>

      <p className="mt-6 text-sm text-white/60" aria-live="polite">
        {shown.length} {shown.length === 1 ? "artwork" : "artworks"}
      </p>

      <AnimatePresence mode="wait" initial={false}>
        <motion.ul
          key={key}
          className="mt-4 columns-2 gap-4 sm:columns-3 sm:gap-6 lg:columns-4"
          initial="hidden"
          animate="show"
          exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.15 } }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: reduced ? 0 : 0.05 } } }}
        >
          {shown.map((card, index) => (
            <motion.li
              key={card.slug}
              className="mb-6 break-inside-avoid sm:mb-8"
              variants={{
                hidden: reduced ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.97 },
                show: { opacity: 1, y: 0, scale: 1, transition: { duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] } },
              }}
            >
              <ArtTile card={card} showArtist={showArtist} priority={index < 4} />
            </motion.li>
          ))}
        </motion.ul>
      </AnimatePresence>
      {shown.length === 0 && <p className="py-16 text-center text-white/60">No artworks match these filters.</p>}
    </div>
  );
}
