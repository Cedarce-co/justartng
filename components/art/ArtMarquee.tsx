"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CollectionBadge, StatusBadge } from "@/components/art/Badges";
import { artworkHref, priceLine, type ArtCard } from "@/lib/art";

/** At least this many cards in each loop, so the row never runs short on a wide screen. */
const MIN_PER_LOOP = 10;

/**
 * Paintings drifting slowly across the page, like a gallery wall on a conveyor.
 * - Hover (mouse), touch, or keyboard focus stops the row, and the painting shows "View this artwork".
 * - On phones, tap a painting to stop and reveal its button; swipe to move the row by hand.
 * - Reduced motion: a still row you scroll yourself.
 */
export function ArtMarquee({ cards, speed = 34, showCollection = false }: { cards: ArtCard[]; speed?: number; showCollection?: boolean }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const root = useRef<HTMLDivElement>(null);
  const loop = useRef<HTMLDivElement>(null);
  const loopWidth = useRef(0);
  const [active, setActive] = useState<string | null>(null);
  const hovering = useRef(false);
  const focused = useRef(false);
  const panning = useRef(false);
  const justPanned = useRef(false);
  const onScreen = useRef(true);

  // Repeat the list so one loop is always wider than the screen.
  const loopCards = useMemo(() => {
    if (cards.length === 0) return [];
    const times = Math.max(1, Math.ceil(MIN_PER_LOOP / cards.length));
    return Array.from({ length: times }, () => cards).flat();
  }, [cards]);

  useEffect(() => {
    const element = loop.current;
    if (!element) return;
    const measure = () => {
      loopWidth.current = element.offsetWidth;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [loopCards]);

  // Rest while off screen, to save battery on phones.
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Tapping anywhere else lets the row move again.
  useEffect(() => {
    if (!active) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [active]);

  const place = useCallback(
    (value: number) => {
      const width = loopWidth.current;
      if (!width) return x.set(value);
      let next = value % width;
      if (next > 0) next -= width;
      x.set(next);
    },
    [x],
  );

  useAnimationFrame((_, delta) => {
    if (reduced || !onScreen.current || hovering.current || focused.current || panning.current || active) return;
    place(x.get() - (speed * Math.min(delta, 64)) / 1000);
  });

  if (cards.length === 0) return null;

  if (reduced) {
    return (
      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8">
        {cards.map((card) => (
          <MarqueeCard key={card.slug} card={card} active showCollection={showCollection} onSelect={() => {}} />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={root}
      className="fade-x relative -mx-5 overflow-hidden py-3 sm:-mx-8"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") hovering.current = true;
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") hovering.current = false;
      }}
      onFocusCapture={() => {
        focused.current = true;
      }}
      onBlurCapture={() => {
        focused.current = false;
      }}
    >
      <motion.div
        className="flex w-max cursor-grab active:cursor-grabbing"
        style={{ x, touchAction: "pan-y" }}
        onPanStart={() => {
          panning.current = true;
          justPanned.current = true;
          setActive(null);
        }}
        onPan={(_, info) => place(x.get() + info.delta.x)}
        onPanEnd={() => {
          panning.current = false;
          // The click that ends a swipe shouldn't select a painting.
          window.setTimeout(() => {
            justPanned.current = false;
          }, 60);
        }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} ref={copy === 0 ? loop : undefined} className="flex gap-4 pr-4 sm:gap-6 sm:pr-6" aria-hidden={copy === 1 || undefined}>
            {loopCards.map((card, index) => (
              <MarqueeCard
                key={`${card.slug}-${index}`}
                card={card}
                lifted={index % 2 === 1}
                active={active === `${copy}-${index}`}
                hidden={copy === 1 || index >= cards.length}
                showCollection={showCollection}
                onSelect={() => {
                  if (justPanned.current) return;
                  setActive(`${copy}-${index}`);
                }}
              />
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

function MarqueeCard({
  card,
  active,
  lifted = false,
  hidden = false,
  showCollection,
  onSelect,
}: {
  card: ArtCard;
  active: boolean;
  lifted?: boolean;
  /** Repeats of a card are skipped by screen readers and the keyboard. */
  hidden?: boolean;
  showCollection: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      className={`group relative shrink-0 snap-start select-none ${lifted ? "mt-6 sm:mt-10" : ""}`}
      onClick={onSelect}
      aria-hidden={hidden || undefined}
    >
      <motion.div
        className="relative h-56 overflow-hidden rounded-xl border border-white/10 bg-white/5 shadow-[0_24px_50px_rgba(2,8,30,0.55)] sm:h-72 lg:h-80"
        style={{ aspectRatio: `${card.width} / ${card.height}` }}
        whileHover={{ y: -6 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
      >
        <Image src={card.thumb} alt={hidden ? "" : card.alt} fill draggable={false} sizes="(min-width: 1024px) 320px, 240px" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
          <StatusBadge status={card.status} />
          {/* Only the first collection is called out; the newest is the default */}
          {showCollection && card.collection?.endsWith("1.0") && <CollectionBadge name={card.collection} />}
        </div>

        {/* Stopped: the way into the painting's page */}
        <div
          className={`absolute inset-0 flex items-end justify-center bg-gradient-to-t from-[#020818]/85 via-[#020818]/25 to-transparent p-3 transition-opacity duration-300 ${
            active ? "opacity-100" : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100"
          }`}
        >
          <Link
            href={artworkHref(card.slug)}
            tabIndex={hidden ? -1 : undefined}
            onClick={(event) => event.stopPropagation()}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f5d08a] px-4 text-sm font-bold text-[#1a140c] shadow-lg transition-transform duration-300 ${
              active ? "translate-y-0 scale-100" : "translate-y-3 scale-95 group-hover:translate-y-0 group-hover:scale-100"
            }`}
          >
            View this artwork
            <span aria-hidden="true">&rarr;</span>
            <span className="sr-only">: {card.title}</span>
          </Link>
        </div>
      </motion.div>
      <div className="mt-3 max-w-[16rem] px-0.5">
        <p className="truncate font-serif text-lg leading-tight text-white">{card.title}</p>
        <p className="mt-0.5 text-sm font-semibold text-[#f5d08a]">{priceLine(card)}</p>
      </div>
    </div>
  );
}
