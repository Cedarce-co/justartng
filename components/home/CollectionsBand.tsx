"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

export type HomeCollection = {
  id: string;
  name: string;
  subtitle: string;
  year: string;
  intro: string;
  count: number;
  onSale: number;
  /** Three paintings for the fanned stack. */
  covers: { src: string; alt: string }[];
};

/** Where each card of the stack sits: closed, and fanned out. */
const FAN = [
  { rest: { rotate: -4, x: -6 }, open: { rotate: -12, x: -50, y: 10 } },
  { rest: { rotate: 4, x: 6 }, open: { rotate: 10, x: 50, y: 10 } },
  { rest: { rotate: 0, x: 0 }, open: { rotate: 0, x: 0, y: -14 } },
];

function CollectionCard({ collection, index }: { collection: HomeCollection; index: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.li
      className="w-[82vw] max-w-md shrink-0 snap-center sm:w-auto sm:max-w-none"
      initial={reduced ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : index * 0.12, ease }}
    >
      <motion.div initial="rest" whileInView="open" whileHover="open" viewport={{ once: false, amount: 0.7 }} className="h-full">
        <Link
          href={`/works?collection=${collection.id}`}
          className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-[linear-gradient(160deg,#0b1a4d,#06102e)] p-6 shadow-[0_30px_60px_rgba(2,8,30,0.5)] sm:p-8"
        >
          {/* A stack of the collection's paintings that fans out */}
          <div className="relative mx-auto h-56 w-40 sm:h-64 sm:w-44" aria-hidden="true">
            {collection.covers.map((cover, i) => (
              <motion.div
                key={cover.src}
                className="absolute inset-0 overflow-hidden rounded-xl border-[3px] border-[#f3f7ff] shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
                variants={reduced ? undefined : { rest: FAN[i].rest, open: FAN[i].open }}
                transition={{ type: "spring", stiffness: 160, damping: 16, delay: i * 0.05 }}
              >
                <Image src={cover.src} alt="" fill sizes="180px" className="object-cover" />
              </motion.div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${index === 0 ? "border-white/20 text-white/85" : "border-[#38bdf8]/40 bg-[#38bdf8]/15 text-[#9bdcfb]"}`}>
              {collection.subtitle} · {collection.year}
            </span>
            {collection.onSale > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3dd68c]/40 bg-[#3dd68c]/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8ff0bf]">
                <span className="size-1.5 rounded-full bg-[#3dd68c]" aria-hidden="true" />
                {collection.onSale} on sale
              </span>
            )}
          </div>
          <h3 className="mt-3 font-serif text-3xl text-white">{collection.name}</h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-white/70">{collection.intro}</p>
          <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#f5d08a]">
            Browse {collection.count} artworks
            <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
              &rarr;
            </span>
          </span>
        </Link>
      </motion.div>
    </motion.li>
  );
}

/** Hues That Heal 2.0 and 1.0, side by side on desktop and as a swipeable pair on phones. */
export function CollectionsBand({ collections }: { collections: HomeCollection[] }) {
  const reduced = useReducedMotion();
  return (
    <section id="collections" className="relative overflow-hidden border-t border-white/10 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.p
          className="text-xs font-semibold uppercase tracking-[0.28em] text-[#f5d08a]"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: reduced ? 0 : 0.6, ease }}
        >
          The collections
        </motion.p>
        <motion.h2
          className="font-display mt-3 text-[clamp(2.2rem,5vw,3.75rem)] font-semibold leading-[1] tracking-[-0.03em] text-white"
          initial={reduced ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : 0.08, ease }}
        >
          Two exhibitions, <span className="text-hues">one journey of faith.</span>
        </motion.h2>
      </div>
      <ul className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-auto sm:grid sm:max-w-6xl sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-8">
        {collections.map((collection, index) => (
          <CollectionCard key={collection.id} collection={collection} index={index} />
        ))}
      </ul>
    </section>
  );
}
