"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MotionLink = motion.create(Link);

export function SiteHeader({ studioOpen }: { studioOpen: boolean }) {
  const home = usePathname() === "/";
  const reduced = useReducedMotion();
  // Leads to the 3D studio section at the end of the home page: the way in once it's open, a preview until then.
  const links = [{ href: "/#studio", label: studioOpen ? "See 3D Exhibition Studio" : "Anticipate 3D Studio" }];

  return (
    <motion.header
      className={home ? "absolute inset-x-0 top-0 z-30 border-b border-white/10 bg-[#06102e]/40 text-white backdrop-blur-md" : "border-b border-line"}
      initial={reduced ? false : { opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-2.5 sm:px-8">
        <MotionLink
          href="/"
          className="inline-flex min-h-11 items-center"
          aria-label="Hues That Heal, home"
          whileHover={reduced ? undefined : { scale: 1.04 }}
          whileTap={reduced ? undefined : { scale: 0.96 }}
          transition={{ type: "spring", stiffness: 420, damping: 22 }}
        >
          <Image src="/imgbg/heusnobg.png" alt="" width={707} height={353} priority className="h-11 w-auto sm:h-12" />
        </MotionLink>
        <nav aria-label="Primary" className="flex flex-wrap items-center">
          {links.map((link) => (
            <MotionLink
              key={link.href}
              href={link.href}
              className="group inline-flex min-h-11 items-center gap-2.5 px-2.5 text-base font-bold sm:text-lg"
              initial={reduced ? false : { opacity: 0, scale: 0.85 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: [0.85, 1.08, 1] }}
              transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
              whileHover={reduced ? undefined : { y: -2, scale: 1.04 }}
              whileTap={reduced ? undefined : { scale: 0.96 }}
            >
              {/* A live dot with a ripple: something is happening here */}
              <span className="relative grid size-2.5 place-items-center" aria-hidden="true">
                {!reduced && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-[#f5b82e]"
                    animate={{ scale: [1, 2.6], opacity: [0.7, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <span className="relative size-2.5 rounded-full bg-[#f5b82e]" />
              </span>
              {/* Gradient text with a light that runs through it */}
              <motion.span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: home
                    ? "linear-gradient(100deg,#ffffff 0%,#ffffff 38%,#f5d08a 46%,#f97316 50%,#38bdf8 54%,#ffffff 62%,#ffffff 100%)"
                    : "linear-gradient(100deg,#1748c4 0%,#1748c4 38%,#f97316 46%,#f5b82e 50%,#38bdf8 54%,#1748c4 62%,#1748c4 100%)",
                  backgroundSize: "250% 100%",
                }}
                animate={reduced ? undefined : { backgroundPosition: ["100% 0%", "-50% 0%"] }}
                transition={reduced ? undefined : { duration: 1.8, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut" }}
              >
                {link.label}
              </motion.span>
              {/* Points the way, nudging right like the drag buttons' arrows */}
              <motion.span
                aria-hidden="true"
                className={home ? "text-[#f5d08a]" : "text-accent"}
                animate={reduced ? undefined : { x: [0, 5, 0] }}
                transition={reduced ? undefined : { duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              >
                &rarr;
              </motion.span>
            </MotionLink>
          ))}
        </nav>
      </div>
    </motion.header>
  );
}
