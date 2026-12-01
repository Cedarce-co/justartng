"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArtTile } from "@/components/art/ArtTile";
import { CollectionBadge, StatusBadge } from "@/components/art/Badges";
import { WorkWriteup } from "@/components/WorkWriteup";
import { artistHref, artworkHref, formatPrice, STATUS, type ArtCard, type SaleStatus } from "@/lib/art";

const ease = [0.22, 1, 0.36, 1] as const;

export type DetailWork = {
  slug: string;
  title: string;
  artist: string;
  artistId: string;
  artistRole: string;
  artistAccent: string;
  year: string;
  medium: string;
  size: string;
  writeup: string;
  image: string;
  alt: string;
  width: number;
  height: number;
  status: SaleStatus;
  price: number | null;
  collection: string | null;
};

function ArrowIcon({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className={`size-5 ${back ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 10h11M11 5l5 5-5 5" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 13V3M6 7l4-4 4 4M4 11v5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-5" />
    </svg>
  );
}

function BuyButton({ href, label, className = "" }: { href: string; label: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group relative inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-full bg-[#f5d08a] px-6 text-base font-bold text-[#1a140c] shadow-[0_12px_30px_rgba(245,184,46,0.35)] ${className}`}
      whileHover={reduced ? undefined : { scale: 1.03 }}
      whileTap={reduced ? undefined : { scale: 0.96 }}
    >
      {/* A light sweeps across now and then, to draw the eye */}
      {!reduced && (
        <motion.span
          className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-white/50 blur-sm"
          initial={{ left: "-40%" }}
          animate={{ left: ["-40%", "140%"] }}
          transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2.8, ease: "easeInOut" }}
          aria-hidden="true"
        />
      )}
      <span className="relative">{label}</span>
      <span className="relative transition-transform duration-300 group-hover:translate-x-1">
        <ArrowIcon />
      </span>
      <span className="sr-only"> (opens a form in a new tab)</span>
    </motion.a>
  );
}

/** The painting full screen. Drag it down (or tap ×) to close. */
function Lightbox({ work, onClose }: { work: DetailWork; onClose: () => void }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const key = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={work.title}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#020818]/95 p-3 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="relative h-full w-full"
        drag={reduced ? false : "y"}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.6}
        onDragEnd={(_, info) => {
          if (Math.abs(info.offset.y) > 120) onClose();
        }}
        initial={reduced ? false : { scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={reduced ? undefined : { scale: 0.92, opacity: 0 }}
        transition={{ duration: reduced ? 0 : 0.35, ease }}
        onClick={(event) => event.stopPropagation()}
      >
        <Image src={work.image} alt={work.alt} fill sizes="100vw" className="object-contain" draggable={false} />
      </motion.div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] grid size-11 place-items-center rounded-full border-2 border-white/70 bg-black/70 text-white"
      >
        <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M5 5l10 10M15 5L5 15" />
        </svg>
      </button>
      <p className="pointer-events-none absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] text-center text-xs text-white/60">Drag down or tap outside to close</p>
    </motion.div>
  );
}

/**
 * The page for one artwork: the painting, its label, price, story and the Buy button,
 * then more by the same artist and a way to see all of them.
 * On phones it behaves like an app screen: swipe the painting for the next one, tap it to see it full screen,
 * and the price and Buy button stay pinned to the bottom.
 */
export function WorkDetail({
  work,
  buyUrl,
  more,
  previous,
  next,
  total,
}: {
  work: DetailWork;
  buyUrl: string;
  more: ArtCard[];
  previous: string | null;
  next: string | null;
  total: number;
}) {
  const reduced = useReducedMotion();
  const router = useRouter();
  const [zoom, setZoom] = useState(false);
  const closeZoom = useCallback(() => setZoom(false), []);
  const [copied, setCopied] = useState(false);
  const dragged = useRef(false);
  const status = STATUS[work.status];
  const price = formatPrice(work.price);
  const firstName = work.artist.split(" ")[0];

  const details = [
    ["Artist", work.artist],
    ["Year", work.year],
    ["Medium", work.medium],
    ["Size", work.size],
    ["Collection", work.collection ?? ""],
  ].filter(([, value]) => Boolean(value));

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${work.title} by ${work.artist}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Sharing was cancelled.
    }
  };

  const rise = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.6, delay: reduced ? 0 : delay, ease },
  });

  return (
    <div className="pb-32 lg:pb-20">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 pt-4 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14 lg:pt-10">
        {/* The painting */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="mb-3 flex items-center justify-between">
            <Link
              href={artistHref(work.artistId)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 pl-2.5 pr-4 text-sm font-semibold text-white/85 backdrop-blur-md hover:bg-white/10"
            >
              <ArrowIcon back />
              {firstName}&rsquo;s works
            </Link>
            <button
              type="button"
              onClick={share}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-semibold text-white/85 backdrop-blur-md hover:bg-white/10"
            >
              <ShareIcon />
              {copied ? "Link copied" : "Share"}
            </button>
          </div>

          <motion.div
            className="relative"
            initial={reduced ? false : { opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.7, ease }}
          >
            <motion.button
              type="button"
              aria-label={`See ${work.title} full screen`}
              className="relative block w-full cursor-zoom-in touch-pan-y overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-[0_40px_80px_rgba(2,8,30,0.6)]"
              style={{ aspectRatio: `${work.width} / ${work.height}` }}
              drag={reduced || (!previous && !next) ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.35}
              onDragStart={() => {
                dragged.current = true;
              }}
              onDragEnd={(_, info) => {
                window.setTimeout(() => {
                  dragged.current = false;
                }, 50);
                if (info.offset.x < -80 && next) router.push(artworkHref(next));
                else if (info.offset.x > 80 && previous) router.push(artworkHref(previous));
              }}
              onClick={() => {
                if (!dragged.current) setZoom(true);
              }}
            >
              <Image src={work.image} alt={work.alt} fill priority sizes="(min-width: 1024px) 56vw, 100vw" className="pointer-events-none object-cover" draggable={false} />
              <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md">Tap to enlarge</span>
            </motion.button>

            {/* Previous and next by the same artist */}
            {(previous || next) && (
              <div className="mt-3 flex items-center justify-between text-sm text-white/60">
                {previous ? (
                  <Link href={artworkHref(previous)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 hover:text-white">
                    <ArrowIcon back /> Previous
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-xs lg:hidden">Swipe the painting for more</span>
                {next ? (
                  <Link href={artworkHref(next)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 hover:text-white">
                    Next <ArrowIcon />
                  </Link>
                ) : (
                  <span />
                )}
              </div>
            )}
          </motion.div>
        </div>

        {/* Its label */}
        <div>
          <motion.div className="flex flex-wrap items-center gap-2" {...rise(0.1)}>
            <StatusBadge status={work.status} />
            {work.collection && <CollectionBadge name={work.collection} />}
          </motion.div>
          <motion.h1 className="mt-4 text-4xl leading-[1.05] text-white sm:text-5xl" {...rise(0.15)}>
            {work.title}
          </motion.h1>
          <motion.div {...rise(0.2)}>
            <Link href={artistHref(work.artistId)} className="group mt-4 inline-flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full text-sm font-bold text-[#06102e]" style={{ background: work.artistAccent }} aria-hidden="true">
                {work.artist
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </span>
              <span className="leading-tight">
                <span className="block font-semibold text-white group-hover:underline group-hover:underline-offset-4">{work.artist}</span>
                <span className="block text-sm text-white/60">{work.artistRole}</span>
              </span>
            </Link>
          </motion.div>

          {/* Price and Buy */}
          <motion.div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md" {...rise(0.25)}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">{work.status === "sold" ? "Original sold" : "Price"}</p>
            <p className="mt-1 font-serif text-3xl text-[#f5d08a] sm:text-4xl">{work.status === "sold" ? "Prints available" : price ?? "Price on request"}</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-white/70">
              <span className={`size-2 rounded-full ${status.dot}`} aria-hidden="true" />
              {status.note}
            </p>
            <BuyButton href={buyUrl} label={status.buy} className="mt-5 hidden w-full lg:inline-flex" />
          </motion.div>

          <motion.dl className="mt-7 divide-y divide-white/10 border-y border-white/10 text-sm" {...rise(0.3)}>
            {details.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-3 py-3">
                <dt className="text-white/50">{label}</dt>
                <dd className="text-white/90">{value}</dd>
              </div>
            ))}
          </motion.dl>

          {work.writeup && (
            <motion.section className="mt-8" aria-labelledby="story" {...rise(0.35)}>
              <h2 id="story" className="text-xs font-semibold uppercase tracking-[0.24em] text-[#f5d08a]">
                The story
              </h2>
              <WorkWriteup text={work.writeup} className="mt-4 text-white/85" />
            </motion.section>
          )}
        </div>
      </div>

      {/* More by the same artist */}
      {more.length > 0 && (
        <section className="mx-auto mt-16 max-w-6xl px-5 sm:px-8" aria-labelledby="more-by">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/50">Keep looking</p>
              <h2 id="more-by" className="mt-1 text-2xl text-white sm:text-3xl">
                More by {work.artist}
              </h2>
            </div>
            <Link href={artistHref(work.artistId)} className="hidden min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white hover:bg-white hover:text-[#06102e] sm:inline-flex">
              See all {total} artworks <ArrowIcon />
            </Link>
          </div>
          <ul className="no-scrollbar -mx-5 mt-6 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8">
            {more.map((card, index) => (
              <motion.li
                key={card.slug}
                className="w-[42vw] max-w-[15rem] shrink-0 snap-start sm:w-56"
                initial={reduced ? false : { opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : Math.min(index, 5) * 0.06, ease }}
              >
                <ArtTile card={card} fixed sizes="240px" />
              </motion.li>
            ))}
          </ul>
          <Link
            href={artistHref(work.artistId)}
            className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-white/20 text-sm font-semibold text-white hover:bg-white hover:text-[#06102e] sm:hidden"
          >
            See all {total} artworks by {firstName} <ArrowIcon />
          </Link>
        </section>
      )}

      {/* Phones: price and Buy stay at hand, like an app's checkout bar */}
      <motion.div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#06102e]/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden"
        initial={reduced ? false : { y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 30, delay: reduced ? 0 : 0.4 }}
      >
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-white/60">{work.title}</p>
            <p className="truncate font-serif text-lg text-[#f5d08a]">{work.status === "sold" ? "Prints available" : price ?? "Price on request"}</p>
          </div>
          <BuyButton href={buyUrl} label={work.status === "on-sale" ? "Buy now" : status.buy} className="min-h-12 shrink-0 px-5 text-sm" />
        </div>
      </motion.div>

      <AnimatePresence>{zoom && <Lightbox work={work} onClose={closeZoom} />}</AnimatePresence>
    </div>
  );
}
