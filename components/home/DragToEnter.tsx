"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useRef, useState } from "react";

const MotionLink = motion.create(Link);

/** How far along the track (0–1) the knob must be dragged to enter. */
const ENTER_AT = 0.7;

/**
 * A pill with a round knob that visitors drag to the right to enter the 3D studio.
 * The knob is also a normal link, so a tap, a click or the keyboard still gets there.
 */
const SIZES = {
  md: { track: "h-20 max-w-lg sm:h-24", text: "pl-24 pr-12 sm:pl-28", hint: "text-[11px] sm:text-xs", label: "text-base sm:text-lg", knob: "text-2xl" },
  sm: { track: "h-16", text: "pl-[4.5rem] pr-10", hint: "text-[10px]", label: "text-sm", knob: "text-xl" },
  /** Inside a card: just the knob and "Drag to enter"; the card around it says where. */
  xs: { track: "h-12 sm:h-14", text: "pl-12 pr-7 sm:pl-14", hint: "text-[9px] sm:text-[10px]", label: "hidden", knob: "text-base" },
} as const;

export function DragToEnter({ href, label, hint = "Drag to enter", size = "md" }: { href: string; label: string; hint?: string; size?: keyof typeof SIZES }) {
  const s = SIZES[size];
  const router = useRouter();
  const reduced = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLAnchorElement>(null);
  const dragged = useRef(false);
  const [entering, setEntering] = useState(false);
  const x = useMotionValue(0);

  const reach = () => {
    const trackWidth = track.current?.offsetWidth ?? 0;
    const knobWidth = knob.current?.offsetWidth ?? 0;
    return Math.max(1, trackWidth - knobWidth - 16);
  };
  // The trail behind the knob and the fading text follow the drag.
  const fill = useTransform(x, (value) => value + (knob.current?.offsetWidth ?? 64) + 8);
  const textFade = useTransform(x, (value) => 1 - Math.min(1, value / (reach() * 0.6)));

  const onDragEnd = () => {
    const max = reach();
    if (x.get() >= max * ENTER_AT) {
      setEntering(true);
      animate(x, max, { duration: reduced ? 0 : 0.25 });
      router.push(href);
    } else {
      animate(x, 0, reduced ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 30 });
    }
  };

  return (
    <motion.div
      ref={track}
      className={`relative flex w-full select-none items-center overflow-hidden rounded-full border border-white/35 bg-white/[0.04] p-2 backdrop-blur-sm ${s.track}`}
      // A gold glow that breathes around the pill, so the way in is the first thing the eye finds.
      animate={
        reduced || entering
          ? undefined
          : {
              boxShadow: ["0 0 0 0 rgba(245,184,46,0)", "0 0 0 3px rgba(245,184,46,0.55), 0 0 36px 4px rgba(245,184,46,0.35)", "0 0 0 0 rgba(245,184,46,0)"],
              borderColor: ["rgba(255,255,255,0.35)", "rgba(245,208,138,0.9)", "rgba(255,255,255,0.35)"],
            }
      }
      transition={reduced ? undefined : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* A band of light that sweeps across now and then */}
      {!reduced && !entering && (
        <motion.span
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          initial={{ x: "-120%" }}
          animate={{ x: ["-120%", "420%"] }}
          transition={{ duration: 1.3, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut", delay: 0.6 }}
          aria-hidden="true"
        />
      )}

      {/* Trail that fills as the knob moves */}
      <motion.span className="absolute inset-y-2 left-2 rounded-full bg-gradient-to-r from-[#1748c4]/70 to-[#2f7bf0]/40" style={{ width: fill }} aria-hidden="true" />

      <motion.span className={`pointer-events-none relative flex flex-1 flex-col text-left ${s.text}`} style={{ opacity: textFade }} aria-hidden="true">
        <motion.span
          className={`font-semibold uppercase tracking-[0.24em] text-[#f5d08a] ${s.hint}`}
          animate={reduced || entering ? undefined : { opacity: [0.65, 1, 0.65] }}
          transition={reduced ? undefined : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          {entering ? "Opening the studio…" : hint}
        </motion.span>
        <span className={`mt-1 font-semibold leading-snug text-white ${s.label}`}>{label}</span>
      </motion.span>

      {/* Chevrons pointing the way */}
      <span className="pointer-events-none absolute right-5 flex gap-0.5 text-white/60" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={reduced ? undefined : { opacity: [0.2, 1, 0.2], x: [0, 3, 0] }}
            transition={reduced ? undefined : { duration: 1.4, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" }}
          >
            &rsaquo;
          </motion.span>
        ))}
      </span>

      {/* Ripples spreading from the knob, travelling with it */}
      {!reduced &&
        !entering &&
        [0, 1].map((i) => (
          <motion.span
            key={i}
            className="pointer-events-none absolute left-2 top-2 aspect-square h-[calc(100%-1rem)] rounded-full border-2 border-[#f5d08a]"
            style={{ x }}
            animate={{ scale: [1, 1.55], opacity: [0.7, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.9, ease: "easeOut" }}
            aria-hidden="true"
          />
        ))}

      <MotionLink
        ref={knob}
        href={href}
        aria-label={`${label}. Drag right or press to enter.`}
        className={`absolute left-2 top-2 grid aspect-square h-[calc(100%-1rem)] cursor-grab touch-none place-items-center rounded-full border border-white/40 bg-[#1748c4] ${s.knob} text-white shadow-[0_10px_30px_rgba(23,72,196,0.6)] active:cursor-grabbing`}
        style={{ x }}
        drag="x"
        dragConstraints={track}
        dragElastic={0.04}
        dragMomentum={false}
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={onDragEnd}
        onClick={(event) => {
          // A finished drag decides on its own; only a plain tap or click follows the link.
          if (dragged.current) {
            event.preventDefault();
            dragged.current = false;
          }
        }}
        animate={reduced || entering ? undefined : { scale: [1, 1.07, 1] }}
        transition={reduced ? undefined : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* The arrow nudges right: this is the way to drag */}
        <motion.span
          aria-hidden="true"
          animate={reduced || entering ? undefined : { x: [0, 6, 0, 6, 0, 0] }}
          transition={reduced ? undefined : { duration: 2.4, repeat: Infinity, times: [0, 0.12, 0.24, 0.36, 0.48, 1], ease: "easeInOut" }}
        >
          &rarr;
        </motion.span>
      </MotionLink>
    </motion.div>
  );
}
