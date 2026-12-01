"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const TABS = [
  {
    href: "/",
    label: "Home",
    match: (path: string) => path === "/",
    icon: (
      <Icon>
        <path d="M3 11 12 4l9 7v8a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8Z" />
      </Icon>
    ),
  },
  {
    href: "/#artists",
    label: "Artists",
    match: (path: string) => path.startsWith("/artists"),
    icon: (
      <Icon>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5A6.5 6.5 0 0 1 21.5 20" />
      </Icon>
    ),
  },
  {
    href: "/works",
    label: "Artworks",
    match: (path: string) => path.startsWith("/works"),
    icon: (
      <Icon>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="m6 17 4.5-5 3 3 2.5-2.5L19 16" />
        <circle cx="8.5" cy="8.5" r="1.5" />
      </Icon>
    ),
  },
  {
    href: "/events",
    label: "Events",
    match: (path: string) => path.startsWith("/events"),
    icon: (
      <Icon>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </Icon>
    ),
  },
];

/**
 * Phones get an app-style tab bar along the bottom of the screen.
 * It steps aside on an artwork's page, where the price and Buy button take that spot.
 */
export function MobileTabBar() {
  const path = usePathname();
  const reduced = useReducedMotion();
  if (/^\/works\/[^/]+$/.test(path) || path.startsWith("/admin")) return null;

  return (
    <motion.nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#06102e]/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      initial={reduced ? false : { y: 90 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 30, delay: reduced ? 0 : 0.3 }}
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {TABS.map((tab) => {
          const on = tab.match(path);
          return (
            <li key={tab.label}>
              <Link href={tab.href} aria-current={on ? "page" : undefined} className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${on ? "text-[#f5d08a]" : "text-white/60"}`}>
                {on && (
                  <motion.span layoutId="tab-bar-marker" className="absolute top-0 h-[3px] w-10 rounded-b-full bg-[#f5d08a]" transition={{ type: "spring", stiffness: 420, damping: 34 }} aria-hidden="true" />
                )}
                <motion.span whileTap={reduced ? undefined : { scale: 0.85 }}>{tab.icon}</motion.span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
