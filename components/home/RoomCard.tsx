"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { DragToEnter } from "@/components/home/DragToEnter";

export type StudioRoom = {
  id: string;
  name: string;
  subtitle: string;
  href: string;
  /** How many works hang in the room. */
  count: number;
  /** A painting from the room, shown as the card's cover. */
  cover: { src: string; width: number; height: number } | null;
};

/**
 * A room in the 3D studio as a picture card: a painting from it, the artist, and a drag-to-enter at the foot.
 * A tap anywhere on the card goes in too.
 */
export function RoomCard({
  room,
  index,
  wide = false,
  title = room.name,
  eyebrow = `${room.count} works`,
  note,
  className = "",
}: {
  room: StudioRoom;
  index: number;
  /** The lead artist's card: landscape on phones, filling its column on desktop. */
  wide?: boolean;
  /** Defaults to the room's name. */
  title?: string;
  /** The small gold line above the title. */
  eyebrow?: string;
  /** An optional line under the title. */
  note?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={`group relative overflow-hidden rounded-2xl border border-white/25 bg-[#0b1a4d] text-left shadow-[0_18px_40px_rgba(0,0,0,0.45)] ${wide ? "aspect-[16/11] lg:aspect-auto" : "aspect-[3/4]"} ${className}`}
      // The same gold breath as the drag buttons, a beat apart, so the cards read as ways in.
      animate={reduced ? undefined : { borderColor: ["rgba(255,255,255,0.25)", "rgba(245,208,138,0.85)", "rgba(255,255,255,0.25)"] }}
      transition={reduced ? undefined : { duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.4 + index * 0.5 }}
      whileHover={reduced ? undefined : { y: -4 }}
    >
      {/* The whole card is a way in for a tap; keyboard users get the knob below instead. */}
      <Link href={room.href} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
        {room.cover && (
          <Image
            src={room.cover.src}
            alt=""
            fill
            sizes={wide ? "(min-width: 1024px) 32rem, (min-width: 640px) 32rem, 92vw" : "(min-width: 1024px) 16rem, (min-width: 640px) 16rem, 45vw"}
            className="object-cover object-[center_30%] transition-transform duration-700 group-hover:scale-105"
          />
        )}
        {/* Darken the lower half so the name reads over any painting */}
        <span className="absolute inset-0 bg-gradient-to-t from-[#040b24] via-[#040b24]/60 to-transparent" />
      </Link>

      <div className={`pointer-events-none absolute inset-x-0 bottom-0 flex flex-col ${wide ? "gap-2 p-4 sm:p-6" : "gap-1.5 p-2.5 sm:p-3.5"}`}>
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f5d08a] sm:text-[11px]">{eyebrow}</span>
        <span className={`font-display font-semibold leading-tight text-white ${wide ? "text-2xl sm:text-3xl" : "text-base sm:text-xl"}`}>{title}</span>
        {note && <span className="-mt-1 text-xs text-white/75 sm:text-sm">{note}</span>}
        <div className={`pointer-events-auto ${wide ? "mt-2 max-w-xs" : "mt-1.5"}`}>
          <DragToEnter href={room.href} size="xs" hint="Drag to enter" label={`${title}'s room`} />
        </div>
      </div>
    </motion.div>
  );
}
