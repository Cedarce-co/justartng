"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { roman, script } from "@/app/fonts";
import { HeroLines } from "@/components/home/Blueprint";
import { Breathe } from "@/components/home/motion";
import { InteractiveImage } from "@/components/InteractiveImage";


const ease = [0.22, 1, 0.36, 1] as const;

export type HeroDetails = {
  edition: string;
  date: string | null;
  venue: string | null;
  address: string | null;
  map: string | null;
  credit: string;
  /** How many originals can still be bought. */
  onSale: number;
};

/** A framed painting, for the collection. */
function FrameIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="size-8">
      <rect x="4" y="5" width="24" height="22" rx="2" />
      <path d="m8 22 6-7 4 4 3-3 4 6" strokeLinecap="round" />
      <circle cx="11" cy="11" r="2" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-8">
      <circle cx="16" cy="16" r="12" />
      <path d="M16 9v7l-4 3" />
    </svg>
  );
}

/** A tee, for the merch waiting list. */
function TeeIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="size-8">
      <path d="M12 4h8c0 2.2-1.8 4-4 4s-4-1.8-4-4Z" />
      <path d="M12 4 4 8l2.5 6 3.5-1.5V28h12V12.5l3.5 1.5L28 8l-8-4" />
    </svg>
  );
}

function Detail({ icon, href, children }: { icon: ReactNode; href?: string | null; children: ReactNode }) {
  const body = (
    <>
      <span className="mt-0.5 shrink-0 text-[#7dd3fc]" aria-hidden="true">
        {icon}
      </span>
      <span className="text-[15px] leading-snug text-white/85 [text-shadow:0_1px_10px_rgba(4,12,40,0.9)] sm:text-base">{children}</span>
    </>
  );
  const className = "flex items-start gap-3 text-left";
  if (href?.startsWith("/")) {
    return (
      <a href={href} className={`${className} group rounded-lg transition-colors hover:text-white [&>span:last-child]:hover:text-white`}>
        {body}
      </a>
    );
  }
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={`${className} group rounded-lg transition-colors hover:text-white [&>span:last-child]:hover:text-white`}>
        {body}
      </a>
    );
  }
  return <div className={className}>{body}</div>;
}

export function HeroInvitation({ details, merchForm }: { details: HeroDetails; merchForm: string }) {
  const reduced = useReducedMotion();
  const rise = (delay: number, y = 20) => ({
    initial: reduced ? false : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.8, delay: reduced ? 0 : delay, ease },
  });

  return (
    <section className="relative isolate flex flex-col overflow-hidden bg-[linear-gradient(180deg,#040b24_0%,#06102e_40%,#0b1a4d_74%,#08143d_100%)] px-5 pb-20 pt-28 sm:px-10 sm:pb-28 sm:pt-32 lg:min-h-[100svh]">
      {/* Floor: a soft horizon that the artwork sits on */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[45%] bg-[radial-gradient(ellipse_80%_100%_at_50%_100%,rgba(245,184,46,0.16),transparent_75%)]"
        aria-hidden="true"
      />
      <HeroLines />

      <div className="mx-auto flex w-full max-w-6xl lg:w-[90%] lg:max-w-none flex-1 flex-col items-center justify-center text-center">
        {/* The exhibition has passed, but its works live on and are for sale */}
        <motion.p
          className="relative z-10 mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#f5d08a]/40 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#f5d08a] backdrop-blur-sm sm:text-sm"
          {...rise(0, 12)}
        >
          <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
            {!reduced && <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#f5b82e] opacity-75" />}
            <span className="relative inline-flex size-2.5 rounded-full bg-[#f5b82e]" />
          </span>
          {details.onSale > 0 ? `${details.onSale} originals still available` : "The collection is online"}
        </motion.p>
        <motion.h1 className="relative z-10 flex flex-col items-center text-white" {...rise(0.05, 28)}>
          <span className={`${script.className} -mb-[0.35em] text-[clamp(2.2rem,5.6vw,3.8rem)] font-normal leading-none text-[#f5d08a]`}>
            Faith
          </span>
          <span className={`${roman.className} pl-[0.2em] text-[clamp(2.2rem,7vw,5rem)] font-semibold uppercase leading-none tracking-[0.2em]`}>
            Art
          </span>
        </motion.h1>

        <motion.p className={`${roman.className} relative z-10 mt-3 flex items-baseline gap-3 text-[clamp(1.2rem,3vw,2.1rem)] uppercase leading-none tracking-[0.12em] text-white sm:mt-4`} {...rise(0.2)}>
          <span className="font-normal">Exhibition</span>
          <span className="text-hues font-semibold">
            {details.edition}
          </span>
        </motion.p>

        <motion.div
          className="relative z-10 mt-8 grid w-full max-w-4xl lg:max-w-6xl gap-6 sm:mt-10 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-white/30"
          {...rise(0.35)}
        >
          <div className="flex justify-start sm:justify-center sm:px-6">
            <Detail icon={<FrameIcon />} href="/works">
              The paintings are still available.
              <br />
              <span className="inline-flex items-center gap-2 font-semibold text-white"><span className="underline-offset-4 decoration-1 group-hover:underline">Own a piece of the collection</span><span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span></span>
            </Detail>
          </div>
          <div className="flex justify-start sm:justify-center sm:px-6">
            <Detail icon={<ClockIcon />}>
              {details.date ? (
                <>
                  Exhibited {details.date}
                  <br />
                  <span className="text-white/65">{details.address ?? details.venue ?? "Lagos"}</span>
                </>
              ) : (
                "Hues That Heal 2.0"
              )}
            </Detail>
          </div>
          <div className="flex justify-start sm:justify-center sm:px-6">
            <Detail icon={<TeeIcon />} href={merchForm}>
              Hues That Heal 2.0 merch is on the way.
              <br />
              <span className="inline-flex items-center gap-2 font-semibold text-white"><span className="underline-offset-4 decoration-1 group-hover:underline">Join the waiting list</span><span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span></span>
            </Detail>
          </div>
        </motion.div>

        <div className="relative z-0 -mt-3 flex w-full flex-col items-center justify-start sm:-mt-8 lg:mt-0">
          <div
            className="pointer-events-none absolute bottom-[18%] left-1/2 h-[60%] w-[min(90%,48rem)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(249,115,22,0.28),rgba(56,189,248,0.16)_55%,transparent)] blur-2xl"
            aria-hidden="true"
          />
          <motion.div
            className="relative w-full max-w-[50rem]"
            initial={reduced ? false : { opacity: 0, y: 48, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduced ? 0 : 1, delay: reduced ? 0 : 0.5, ease }}
          >
            <Breathe scale={1.08} duration={3.6}>
              <InteractiveImage pop={1.2} tilt={14}>
                <Image
                  src="/imgbg/heusnobg.png"
                  alt="Hues That Heal"
                  width={707}
                  height={353}
                  priority
                  sizes="(min-width: 768px) 50rem, 92vw"
                  className="h-auto w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.45)]"
                />
              </InteractiveImage>
            </Breathe>
            {/* Reflection on the floor */}
            <div
              className="pointer-events-none -mt-[4%] aspect-[707/150] overflow-hidden opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
              aria-hidden="true"
            >
              <Image src="/imgbg/heusnobg.png" alt="" width={707} height={353} sizes="(min-width: 768px) 50rem, 92vw" className="h-auto w-full -scale-y-100 blur-[1.5px]" />
            </div>
          </motion.div>
        </div>

        <motion.div className="-mt-4 flex flex-col items-center gap-6 sm:-mt-6 lg:-mt-10" {...rise(0.8, 16)}>
          <p className="flex flex-col items-center justify-center gap-x-3 gap-y-1.5 text-sm font-semibold uppercase tracking-[0.08em] text-white/90 sm:flex-row sm:flex-wrap sm:text-lg sm:tracking-[0.18em] lg:text-2xl">
            {details.credit.split("|").map((part, i) => (
              <span key={i} className="flex items-center gap-x-3">
                {i > 0 && (
                  <span className="hidden sm:inline" aria-hidden="true">
                    |
                  </span>
                )}
                {part.trim()}
              </span>
            ))}
          </p>

          {/* The calls to action: collect a painting, or meet the artists first */}
          <div className="flex w-full max-w-md flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
            <motion.a
              href="/works"
              className="group relative inline-flex min-h-14 items-center justify-center gap-2 overflow-hidden rounded-full bg-[#f5d08a] px-8 text-base font-bold text-[#1a140c] shadow-[0_16px_40px_rgba(245,184,46,0.35)]"
              whileHover={reduced ? undefined : { scale: 1.04 }}
              whileTap={reduced ? undefined : { scale: 0.96 }}
              animate={reduced ? undefined : { boxShadow: ["0 16px 40px rgba(245,184,46,0.25)", "0 16px 50px rgba(245,184,46,0.55)", "0 16px 40px rgba(245,184,46,0.25)"] }}
              transition={reduced ? undefined : { boxShadow: { duration: 2.6, repeat: Infinity, ease: "easeInOut" } }}
            >
              {!reduced && (
                <motion.span
                  className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-white/50 blur-sm"
                  initial={{ left: "-40%" }}
                  animate={{ left: ["-40%", "140%"] }}
                  transition={{ duration: 1.3, repeat: Infinity, repeatDelay: 2.6, ease: "easeInOut" }}
                  aria-hidden="true"
                />
              )}
              <span className="relative">Collect a painting</span>
              <span className="relative transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                &rarr;
              </span>
            </motion.a>
            <motion.a
              href="#artists"
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/5 px-8 text-base font-semibold text-white backdrop-blur-md hover:bg-white hover:text-[#06102e]"
              whileHover={reduced ? undefined : { scale: 1.04 }}
              whileTap={reduced ? undefined : { scale: 0.96 }}
            >
              Meet the artists
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
