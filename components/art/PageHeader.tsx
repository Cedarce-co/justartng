"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

/** The top of a listing page: a back link, an optional round picture, the title and a line or two under it. */
export function PageHeader({
  eyebrow,
  title,
  children,
  image,
  accent = "#f5d08a",
  back = { href: "/", label: "Home" },
  stats = [],
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  image?: { src: string; alt: string } | null;
  accent?: string;
  back?: { href: string; label: string };
  stats?: { label: string; value: number }[];
}) {
  const reduced = useReducedMotion();
  const rise = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.6, delay: reduced ? 0 : delay, ease },
  });

  return (
    <header className="relative pb-8 pt-6 sm:pt-10">
      <motion.div {...rise(0)}>
        <Link href={back.href} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 pl-2.5 pr-4 text-sm font-semibold text-white/85 backdrop-blur-md hover:bg-white/10">
          <svg viewBox="0 0 20 20" className="size-5 rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 10h11M11 5l5 5-5 5" />
          </svg>
          {back.label}
        </Link>
      </motion.div>
      <div className="mt-6 flex items-center gap-4 sm:gap-6">
        {image && (
          <motion.div
            className="relative size-20 shrink-0 overflow-hidden rounded-full border-2 sm:size-28"
            style={{ borderColor: accent }}
            initial={reduced ? false : { scale: 0.6, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 16, delay: 0.1 }}
          >
            <Image src={image.src} alt={image.alt} fill sizes="112px" className="object-cover object-top" priority />
          </motion.div>
        )}
        <div className="min-w-0">
          <motion.p className="text-xs font-semibold uppercase tracking-[0.24em]" style={{ color: accent }} {...rise(0.1)}>
            {eyebrow}
          </motion.p>
          <motion.h1 className="mt-1 text-4xl leading-[1.02] text-white sm:text-6xl" {...rise(0.15)}>
            {title}
          </motion.h1>
        </div>
      </div>
      {children && (
        <motion.div className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg" {...rise(0.22)}>
          {children}
        </motion.div>
      )}
      {stats.length > 0 && (
        <motion.dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3" {...rise(0.28)}>
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-xs uppercase tracking-[0.18em] text-white/50">{stat.label}</dt>
              <dd className="font-serif text-3xl text-white">{stat.value}</dd>
            </div>
          ))}
        </motion.dl>
      )}
    </header>
  );
}
