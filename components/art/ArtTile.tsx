"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { CollectionBadge, StatusBadge } from "@/components/art/Badges";
import { artworkHref, priceLine, type ArtCard } from "@/lib/art";

/**
 * One painting as a card: the whole card opens its page.
 * `fixed` crops to a steady 4:5 frame (for rows); otherwise the painting keeps its own shape (for walls of work).
 */
export function ArtTile({
  card,
  showArtist = false,
  showCollection = true,
  fixed = false,
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 50vw",
  priority = false,
}: {
  card: ArtCard;
  showArtist?: boolean;
  showCollection?: boolean;
  fixed?: boolean;
  sizes?: string;
  priority?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div whileTap={reduced ? undefined : { scale: 0.97 }} transition={{ type: "spring", stiffness: 400, damping: 26 }}>
      <Link href={artworkHref(card.slug)} className="group block rounded-2xl focus-visible:outline-offset-4">
        <div
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-[0_18px_40px_rgba(2,8,30,0.45)]"
          style={{ aspectRatio: fixed ? "4 / 5" : `${card.width} / ${card.height}` }}
        >
          <Image
            src={card.thumb}
            alt={card.alt}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#020818]/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
          <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
            <StatusBadge status={card.status} />
            {showCollection && card.collection?.endsWith("1.0") && <CollectionBadge name={card.collection} />}
          </div>
          <span
            className="absolute bottom-2 right-2 grid size-9 translate-y-2 place-items-center rounded-full bg-[#f5d08a] text-[#1a140c] opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
            aria-hidden="true"
          >
            &rarr;
          </span>
        </div>
        <div className="mt-2.5 px-0.5">
          <p className="line-clamp-2 font-serif text-base leading-snug text-white sm:text-lg">{card.title}</p>
          {showArtist && <p className="mt-0.5 truncate text-xs text-white/60 sm:text-sm">{card.artist}</p>}
          <p className="mt-0.5 text-sm font-semibold text-[#f5d08a]">{priceLine(card)}</p>
        </div>
      </Link>
    </motion.div>
  );
}
