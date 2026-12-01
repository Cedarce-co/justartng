"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { HomeArtist } from "@/components/home/ArtistFeature";

const ease = [0.22, 1, 0.36, 1] as const;

/** How far each card hangs below the wire, so the row follows the wire's gentle sag. */
const DROP = ["h-8", "h-16", "h-10"];

function HangingCard({ artist, index }: { artist: HomeArtist; index: number }) {
  const reduced = useReducedMotion();
  return (
    // Drops in on its string when the section comes into view...
    <motion.li
      className="flex w-[16rem] shrink-0 snap-center flex-col items-center sm:w-[17rem]"
      initial={reduced ? false : { y: -140, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 11, delay: 0.15 + index * 0.18 }}
    >
      {/* ...then sways gently from its pin, and settles when you reach for it. */}
      <motion.a
        href={`#artist-${artist.id}`}
        className="group flex flex-col items-center focus-visible:outline-offset-8"
        style={{ transformOrigin: "50% 0%" }}
        animate={reduced ? undefined : { rotate: [-1.8, 1.8, -1.8] }}
        transition={reduced ? undefined : { duration: 4.2 + index * 0.7, repeat: Infinity, ease: "easeInOut" }}
        whileHover={reduced ? undefined : { rotate: 0, y: 8 }}
        whileTap={reduced ? undefined : { scale: 0.97 }}
      >
        <span className={`w-px bg-white/50 ${DROP[index % DROP.length]}`} aria-hidden="true" />
        {/* The clip */}
        <span className="relative -mb-2 grid size-5 place-items-center rounded-full border border-white/60 bg-[#0b1a4d]" aria-hidden="true">
          <span className="size-1.5 rounded-full bg-white/80" />
        </span>
        <span className="block w-full rounded-[1.4rem] bg-[#f3f7ff] p-3 text-[#0b1a4d] shadow-[0_30px_60px_rgba(2,8,30,0.55)] transition-shadow duration-500 group-hover:shadow-[0_40px_80px_rgba(2,8,30,0.7)]">
          <span className="flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0b1a4d]/50">
            <span>{artist.role}</span>
            <span>#{String(index + 1).padStart(2, "0")}</span>
          </span>
          <span
            className="relative mt-2 block aspect-[4/4.3] overflow-hidden rounded-2xl"
            style={{ background: `linear-gradient(160deg, ${artist.accent}55, ${artist.accent}22 60%, #0b1a4d22)` }}
          >
            {artist.image && (
              <Image
                src={artist.image.src}
                alt={artist.image.alt}
                fill
                sizes="272px"
                className={`transition-transform duration-700 group-hover:scale-105 ${artist.image.painting ? "object-cover" : "object-contain object-bottom"}`}
              />
            )}
          </span>
          <span className="mt-3 block px-1 font-serif text-2xl leading-tight">{artist.name}</span>
          <span className="block px-1 text-sm text-[#0b1a4d]/60">{artist.title}</span>
          <span className="mt-3 flex items-center justify-between border-t border-[#0b1a4d]/10 px-1 pt-3 text-[11px] font-bold uppercase tracking-[0.16em]">
            {artist.cards.length} artworks
            <span className="grid size-8 place-items-center rounded-full bg-[#0b1a4d] text-white transition-transform duration-300 group-hover:translate-y-0.5 group-hover:rotate-90" aria-hidden="true">
              &rarr;
            </span>
          </span>
        </span>
      </motion.a>
    </motion.li>
  );
}

/**
 * "Meet the artists": a card for each artist, hanging from a wire like work clipped up in a studio.
 * Phones get a row to swipe through; each card leads to that artist's section below.
 */
export function MeetTheArtists({ artists, total }: { artists: HomeArtist[]; total: number }) {
  const reduced = useReducedMotion();
  const rise = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.5 },
    transition: { duration: reduced ? 0 : 0.7, delay: reduced ? 0 : delay, ease },
  });

  return (
    <section id="artists" className="relative isolate overflow-hidden border-t border-white/10 bg-[linear-gradient(180deg,#08143d_0%,#06102e_100%)] py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <motion.p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-white/60" {...rise(0)}>
            <span className="size-1.5 rounded-full bg-[#f5b82e]" aria-hidden="true" />
            The artists · Hues That Heal
          </motion.p>
          <h2 className="font-display mt-4 text-[clamp(2.4rem,6vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-white">
            <motion.span className="block" {...rise(0.08)}>
              Meet the artists
            </motion.span>
            <motion.span className="text-hues block pb-1" {...rise(0.16)}>
              behind the work.
            </motion.span>
          </h2>
        </div>
        <motion.div className="max-w-xs text-sm leading-relaxed text-white/70" {...rise(0.24)}>
          Three artists, one story of faith. Every original still on sale can be collected today.
          <p className="mt-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#8ff0bf]">
            <span className="size-1.5 rounded-full bg-[#3dd68c]" aria-hidden="true" />
            {artists.length} artists · {total} artworks
          </p>
        </motion.div>
      </div>

      <div className="no-scrollbar relative mt-10 snap-x snap-mandatory overflow-x-auto pb-10 sm:mt-14">
        <div className="relative mx-auto w-max min-w-full px-5 sm:px-8 lg:max-w-6xl">
          {/* The wire, sagging a little in the middle */}
          <svg className="absolute inset-x-0 top-0 h-12 w-full" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 6 Q50 34 100 6" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.25" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 1.5 }} />
          </svg>
          <ul className="relative flex justify-between gap-6 pt-1 sm:gap-10 lg:justify-around">
            {artists.map((artist, index) => (
              <HangingCard key={artist.id} artist={artist} index={index} />
            ))}
          </ul>
        </div>
      </div>
      <p className="px-5 text-center text-xs text-white/50 lg:hidden">Swipe to meet each artist</p>
    </section>
  );
}
