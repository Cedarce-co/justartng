"use client";

import { motion, useReducedMotion } from "framer-motion";
import { script } from "@/app/fonts";
import { Blueprint, Mark, Ring } from "@/components/home/Blueprint";
import { MerchTee } from "@/components/home/MerchTee";

const ease = [0.22, 1, 0.36, 1] as const;

/** The Hues That Heal merch store is coming: a waiting list, backed by a Google Form. */
export function MerchSection({ formUrl }: { formUrl: string }) {
  const reduced = useReducedMotion();
  const rise = (delay: number, y = 24) => ({
    initial: reduced ? false : { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.4 },
    transition: { duration: reduced ? 0 : 0.8, delay: reduced ? 0 : delay, ease },
  });

  return (
    <section
      id="merch"
      aria-labelledby="merch-title"
      className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#06102e_0%,#0a1a4a_55%,#040b24_100%)] py-24 text-white sm:py-32"
    >
      <Blueprint>
        <Ring cx="78%" cy="40%" r={220} dashed opacity={0.16} />
        <Mark x="6%" y="14%" shape="hex" size={18} spin={24} opacity={0.55} />
        <Mark x="94%" y="86%" shape="diamond" size={14} filled gold />
        <Mark x="46%" y="92%" shape="plus" size={16} spin={18} opacity={0.5} desktopOnly />
      </Blueprint>

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <div className="text-center lg:text-left">
          <motion.p className="text-xs font-semibold uppercase tracking-[0.42em] text-[#f5d08a]" {...rise(0, 14)}>
            Merch store &middot; coming soon
          </motion.p>
          <motion.h2
            id="merch-title"
            className="font-display mt-4 text-[clamp(2.6rem,7vw,4.75rem)] font-bold leading-none tracking-[-0.035em]"
            {...rise(0.1, 30)}
          >
            Wear the <span className={`${script.className} text-hues inline-block px-[0.15em] pb-[0.15em] font-normal tracking-normal`}>hues</span>
          </motion.h2>
          <motion.p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg lg:mx-0" {...rise(0.2)}>
            Hues That Heal 2.0 merchandise is on the way. Join the waiting list.
          </motion.p>
          <motion.div className="mt-9 flex justify-center lg:justify-start" {...rise(0.3, 16)}>
            <motion.a
              href={formUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#f5d08a] px-8 text-base font-bold text-[#1a140c] shadow-[0_16px_40px_rgba(245,184,46,0.35)]"
              whileHover={reduced ? undefined : { scale: 1.04 }}
              whileTap={reduced ? undefined : { scale: 0.96 }}
            >
              Join the list
              <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                &rarr;
              </span>
            </motion.a>
          </motion.div>
        </div>

        <motion.div className="relative" {...rise(0.25, 40)}>
          <div
            className="pointer-events-none absolute inset-[-8%] -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(249,115,22,0.45),rgba(56,189,248,0.28)_55%,transparent)] blur-2xl"
            aria-hidden="true"
          />
          {/* A black tee on a dark page: the warm glow behind it gives the shirt its edge. */}
          <MerchTee formUrl={formUrl} />
        </motion.div>
      </div>
    </section>
  );
}
