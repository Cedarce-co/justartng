"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";
import { ArtMarquee } from "@/components/art/ArtMarquee";
import { artistHref, type ArtCard } from "@/lib/art";

const ease = [0.22, 1, 0.36, 1] as const;

export type HomeArtist = {
  id: string;
  name: string;
  displayName: string;
  role: string;
  title: string;
  location: string;
  intro: string;
  bio: string[];
  quote: string;
  instagram: string;
  accent: string;
  image: { src: string; width: number; height: number; alt: string; painting: boolean } | null;
  cards: ArtCard[];
  /** This artist's works from Hues That Heal 1.0, when they have any. */
  firstCollection: ArtCard[];
};

type TabId = "works" | "first" | "about";

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 10h11M11 5l5 5-5 5" />
    </svg>
  );
}

function SeeAll({ href, label }: { href: string; label: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div whileHover={reduced ? undefined : { scale: 1.03 }} whileTap={reduced ? undefined : { scale: 0.96 }} className="w-full sm:w-auto">
      <Link
        href={href}
        className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#f5d08a] px-6 text-sm font-bold text-[#1a140c] shadow-[0_12px_30px_rgba(245,184,46,0.3)] sm:w-auto"
      >
        {label}
        <span className="transition-transform duration-300 group-hover:translate-x-1">
          <Arrow />
        </span>
      </Link>
    </motion.div>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * One artist's section on the home page: their name, then tabs for their artworks (a slowly moving row),
 * Hues That Heal 1.0 where they have works in it, and their story.
 */
export function ArtistFeature({ artist, index }: { artist: HomeArtist; index: number }) {
  const reduced = useReducedMotion();
  const onSale = artist.cards.filter((card) => card.status === "on-sale").length;
  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: "works", label: "Artworks", count: artist.cards.length },
    ...(artist.firstCollection.length > 0 ? [{ id: "first" as const, label: "Hues 1.0", count: artist.firstCollection.length }] : []),
    { id: "about", label: "About" },
  ];
  const [tab, setTab] = useState<TabId>("works");
  // Slide the new panel in from the side of the tab that was chosen.
  const direction = useRef(1);
  const choose = (next: TabId) => {
    direction.current = tabs.findIndex((item) => item.id === next) >= tabs.findIndex((item) => item.id === tab) ? 1 : -1;
    setTab(next);
  };
  const rise = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, y: 26 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.4 },
    transition: { duration: reduced ? 0 : 0.7, delay: reduced ? 0 : delay, ease },
  });
  const panel = {
    initial: (dir: number) => (reduced ? { opacity: 0 } : { opacity: 0, x: 40 * dir }),
    animate: { opacity: 1, x: 0, transition: { duration: reduced ? 0 : 0.45, ease } },
    exit: (dir: number) => (reduced ? { opacity: 0 } : { opacity: 0, x: -40 * dir, transition: { duration: reduced ? 0 : 0.25 } }),
  };
  const first = artist.name.split(" ")[0];

  return (
    <section id={`artist-${artist.id}`} className="relative isolate overflow-hidden border-t border-white/10 py-16 sm:py-24" aria-labelledby={`artist-${artist.id}-name`}>
      {/* A glow in the artist's colour */}
      <motion.div
        className={`pointer-events-none absolute top-0 -z-10 aspect-square w-[40rem] rounded-full blur-3xl ${index % 2 ? "-left-48" : "-right-48"}`}
        style={{ background: `radial-gradient(closest-side, ${artist.accent}2e, transparent)` }}
        animate={reduced ? undefined : { scale: [1, 1.12, 1] }}
        transition={reduced ? undefined : { duration: 9, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <motion.p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.28em]" style={{ color: artist.accent }} {...rise(0)}>
              <span className="font-display text-base tracking-normal text-white/40">{String(index + 1).padStart(2, "0")}</span>
              {artist.role}
            </motion.p>
            <motion.h2 id={`artist-${artist.id}-name`} className="font-display mt-3 text-[clamp(2.3rem,6vw,4.25rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-white" {...rise(0.08)}>
              {artist.displayName}
            </motion.h2>
            <motion.p className="mt-4 text-lg leading-snug text-white/75" {...rise(0.16)}>
              {artist.intro}
            </motion.p>
          </div>

          {/* Tabs: a sliding marker on top of the chosen tab, with a count beside each */}
          <motion.div role="tablist" aria-label={`${artist.name}: sections`} className="grid w-full shrink-0 auto-cols-fr grid-flow-col overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] p-1 backdrop-blur-md lg:w-auto" {...rise(0.2)}>
            {tabs.map((item) => {
              const on = item.id === tab;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`${artist.id}-tab-${item.id}`}
                  aria-selected={on}
                  aria-controls={`${artist.id}-panel`}
                  onClick={() => choose(item.id)}
                  className={`relative flex min-h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-sm font-semibold transition-colors sm:gap-2 sm:px-4 lg:px-6 ${on ? "text-[#06102e]" : "text-white/70 hover:text-white"}`}
                >
                  {on && (
                    <motion.span layoutId={`tab-${artist.id}`} className="absolute inset-0 rounded-xl bg-[#f3f7ff]" transition={{ type: "spring", stiffness: 420, damping: 34 }} aria-hidden="true">
                      <span className="absolute inset-x-4 top-0 h-[3px] rounded-b-full" style={{ background: artist.accent }} />
                    </motion.span>
                  )}
                  <span className="relative">{item.label}</span>
                  {item.count !== undefined && (
                    <span className="relative rounded-md px-1.5 text-[11px] font-bold leading-5 text-[#06102e]" style={{ background: on ? `${artist.accent}` : "rgba(255,255,255,0.85)" }}>
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </motion.div>
        </div>

        <div id={`${artist.id}-panel`} role="tabpanel" aria-labelledby={`${artist.id}-tab-${tab}`} className="relative mt-10 sm:mt-12">
          <AnimatePresence mode="wait" initial={false} custom={direction.current}>
            <motion.div key={tab} custom={direction.current} variants={panel} initial="initial" animate="animate" exit="exit">
              {tab === "works" && (
                <>
                  <ArtMarquee cards={artist.cards} showCollection={artist.firstCollection.length > 0} />
                  <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
                    <p className="text-sm text-white/65">
                      <span className="font-semibold text-white">{artist.cards.length} artworks</span>
                      {onSale > 0 && <> · {onSale} on sale</>} · Hover or tap a painting to stop it
                    </p>
                    <SeeAll href={artistHref(artist.id)} label={`See all artworks by ${first}`} />
                  </div>
                </>
              )}

              {tab === "first" && (
                <>
                  <p className="max-w-2xl text-base leading-relaxed text-white/75">
                    <span className="mr-2 inline-flex rounded-full border border-[#38bdf8]/40 bg-[#38bdf8]/15 px-2.5 py-1 align-middle text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9bdcfb]">
                      Hues That Heal 1.0
                    </span>
                    Where the journey began. Many of these have found homes: prints of those are available, and the rest can still be collected.
                  </p>
                  <div className="mt-6">
                    <ArtMarquee cards={artist.firstCollection} speed={28} />
                  </div>
                  <div className="mt-8 flex justify-center sm:justify-end">
                    <SeeAll href={`${artistHref(artist.id)}?collection=hues-1`} label="See all of Hues That Heal 1.0" />
                  </div>
                </>
              )}

              {tab === "about" && (
                <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
                  {artist.image && (
                    <motion.div
                      className={`relative mx-auto w-full max-w-sm overflow-hidden rounded-[2rem] ${artist.image.painting ? "border border-white/10 shadow-[0_40px_80px_rgba(2,8,30,0.6)]" : ""}`}
                      style={{ aspectRatio: `${artist.image.width} / ${artist.image.height}`, background: artist.image.painting ? undefined : `linear-gradient(170deg, ${artist.accent}40, transparent 70%)` }}
                      animate={reduced ? undefined : { y: [0, -8, 0] }}
                      transition={reduced ? undefined : { duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Image src={artist.image.src} alt={artist.image.alt} fill sizes="(min-width: 1024px) 380px, 90vw" className={artist.image.painting ? "object-cover" : "object-contain object-bottom"} />
                    </motion.div>
                  )}
                  <div>
                    <blockquote className="relative pl-8 font-serif text-2xl italic leading-snug text-white sm:text-3xl">
                      <span className="absolute -left-1 -top-3 font-serif text-6xl not-italic leading-none" style={{ color: artist.accent }} aria-hidden="true">
                        &ldquo;
                      </span>
                      {artist.quote}
                    </blockquote>
                    <div className="mt-6 space-y-4 text-base leading-relaxed text-white/75">
                      {artist.bio.map((paragraph, i) => (
                        <p key={i}>{paragraph}</p>
                      ))}
                    </div>
                    <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-white/80">
                      <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 px-4">
                        <span className="size-1.5 rounded-full" style={{ background: artist.accent }} aria-hidden="true" />
                        {artist.title}
                      </span>
                      <span className="inline-flex min-h-10 items-center rounded-full border border-white/15 px-4">{artist.location}</span>
                      {artist.instagram && (
                        <a href={artist.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 px-4 hover:bg-white hover:text-[#06102e]">
                          <InstagramIcon />
                          Instagram
                        </a>
                      )}
                    </div>
                    <div className="mt-8">
                      <SeeAll href={artistHref(artist.id)} label={`See all artworks by ${first}`} />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
