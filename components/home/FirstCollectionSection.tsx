"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { DragToEnter } from "@/components/home/DragToEnter";

const ease = [0.22, 1, 0.36, 1] as const;

export type FirstCollection = {
  name: string;
  href: string;
  /** How many paintings hang in the room, and how many of those originals have sold. */
  count: number;
  sold: number;
};

/** Hues That Heal 1.0: Lekan's first collection, with its own way into the studio. */
export function FirstCollectionSection({ collection, open }: { collection: FirstCollection; /** The studio button only shows once it opens. */ open: boolean }) {
  const reduced = useReducedMotion();

  const stack: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduced ? 0 : 0.1, delayChildren: reduced ? 0 : 0.05 } },
  };
  const item: Variants = {
    hidden: reduced ? { opacity: 1 } : { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.7, ease } },
  };

  return (
    <section
      id="hues-1"
      aria-labelledby="hues-1-title"
      className="relative isolate overflow-hidden border-t border-white/10 bg-[linear-gradient(180deg,#040b24_0%,#08143d_55%,#06102e_100%)] py-24 text-white sm:py-32"
    >
      {/* Cool glow behind the heading */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[28rem] w-[60rem] max-w-[150vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(56,189,248,0.16),rgba(23,72,196,0.16)_55%,transparent)] blur-2xl"
        aria-hidden="true"
        animate={reduced ? undefined : { opacity: [0.7, 1, 0.7], scale: [1, 1.06, 1] }}
        transition={reduced ? undefined : { duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="mx-auto flex max-w-3xl flex-col items-center px-5 text-center sm:px-8"
        variants={stack}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.4 }}
      >
        <motion.p variants={item} className="text-xs font-semibold uppercase tracking-[0.42em] text-[#f5d08a]">
          Where the journey began
        </motion.p>
        <motion.h2 id="hues-1-title" variants={item} className="font-display mt-5 text-5xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-7xl">
          Hues That Heal <span className="text-hues">1.0</span>
        </motion.h2>
        <motion.span variants={item} className="mt-6 block h-px w-16 bg-white/70" aria-hidden="true" />
        <motion.p variants={item} className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
          The first collection by Olalekan &ldquo;Swanky&rdquo; Isiaka: {collection.count} paintings, {collection.sold} of which have already found homes. Prints of those are
          available, and the rest can still be collected.
        </motion.p>
        {open && (
          <motion.div variants={item} className="mt-12 flex w-full justify-center">
            <DragToEnter href={collection.href} hint="Drag to enter the 3D studio" label={`Walk the ${collection.name} room`} />
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}
