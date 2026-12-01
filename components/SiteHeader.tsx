"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MotionLink = motion.create(Link);

const LINKS = [{ href: "/events", label: "Events" }];

/**
 * The top bar. Over the home page's hero it's see-through; on other pages it stays at the top as you scroll.
 * Phones show the logo and the shop link here; the rest of the navigation is in the tab bar at the bottom.
 */
export function SiteHeader() {
  const home = usePathname() === "/";
  const reduced = useReducedMotion();

  return (
    <motion.header
      className={
        home
          ? "absolute inset-x-0 top-0 z-30 border-b border-white/10 bg-[#06102e]/40 text-white backdrop-blur-md"
          : "sticky top-0 z-30 border-b border-white/10 bg-[#06102e]/85 text-white backdrop-blur-xl"
      }
      initial={reduced ? false : { opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2 sm:px-8 lg:py-2.5">
        <MotionLink
          href="/"
          className="inline-flex min-h-11 items-center"
          aria-label="Hues That Heal, home"
          whileHover={reduced ? undefined : { scale: 1.04 }}
          whileTap={reduced ? undefined : { scale: 0.96 }}
          transition={{ type: "spring", stiffness: 420, damping: 22 }}
        >
          <Image src="/imgbg/heusnobg.png" alt="" width={707} height={353} priority className="h-10 w-auto sm:h-12" />
        </MotionLink>
        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hidden min-h-11 items-center rounded-full px-3 text-sm font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white lg:inline-flex">
              {link.label}
            </Link>
          ))}
          <MotionLink
            href="/works"
            className="group ml-1 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#f5d08a]/50 bg-[#f5d08a]/10 px-4 text-sm font-bold sm:text-base"
            initial={reduced ? false : { opacity: 0, scale: 0.85 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: [0.85, 1.08, 1] }}
            transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
            whileHover={reduced ? undefined : { y: -2, scale: 1.04 }}
            whileTap={reduced ? undefined : { scale: 0.96 }}
          >
            {/* A live dot: originals are on sale now */}
            <span className="relative grid size-2 place-items-center" aria-hidden="true">
              {!reduced && (
                <motion.span
                  className="absolute inset-0 rounded-full bg-[#3dd68c]"
                  animate={{ scale: [1, 2.6], opacity: [0.7, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                />
              )}
              <span className="relative size-2 rounded-full bg-[#3dd68c]" />
            </span>
            <motion.span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: "linear-gradient(100deg,#ffffff 0%,#ffffff 38%,#f5d08a 46%,#f97316 50%,#38bdf8 54%,#ffffff 62%,#ffffff 100%)",
                backgroundSize: "250% 100%",
              }}
              animate={reduced ? undefined : { backgroundPosition: ["100% 0%", "-50% 0%"] }}
              transition={reduced ? undefined : { duration: 1.8, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut" }}
            >
              Shop artworks
            </motion.span>
            <motion.span
              aria-hidden="true"
              className="text-[#f5d08a]"
              animate={reduced ? undefined : { x: [0, 4, 0] }}
              transition={reduced ? undefined : { duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            >
              &rarr;
            </motion.span>
          </MotionLink>
        </nav>
      </div>
    </motion.header>
  );
}
