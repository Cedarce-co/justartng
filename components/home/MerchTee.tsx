"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

const TEE = "/merch/hues-that-heal-2-tee.webp";
const TEE_W = 924;
const TEE_H = 897;

/** How far the tee leans back at rest, in degrees from upright (90 would lie flat on the floor). */
const FLOOR_TILT = 25;
const MAX_ZOOM = 2.8;
/** Seconds per breath of the resting float. */
const FLOAT = 3.8;

/** Paint flecks in the logo's colours; they burst out when the tee is picked up. */
const FLECKS = [
  { x: -46, y: -30, size: 14, color: "#f97316" },
  { x: 44, y: -36, size: 10, color: "#38bdf8" },
  { x: -52, y: 18, size: 9, color: "#facc15" },
  { x: 50, y: 14, size: 16, color: "#ef4444" },
  { x: -18, y: -48, size: 8, color: "#2563eb" },
  { x: 24, y: 44, size: 11, color: "#f5d08a" },
  { x: -34, y: 42, size: 7, color: "#38bdf8" },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const distance = (points: { x: number; y: number }[]) => Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);

/** A highlight that slides over the shirt (and only the shirt) as it turns towards the light. */
function Glare({ x, y, opacity }: { x: MotionValue<number>; y: MotionValue<number>; opacity: MotionValue<number> | number }) {
  const background = useMotionTemplate`radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.32), rgba(255,255,255,0.06) 32%, transparent 55%)`;
  const mask = {
    maskImage: `url(${TEE})`,
    WebkitMaskImage: `url(${TEE})`,
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
  };
  return <motion.div className="pointer-events-none absolute inset-0 mix-blend-screen" style={{ background, opacity, ...mask }} aria-hidden="true" />;
}

/**
 * The tee, laid out on a lit floor. Hover (or tap) picks it up and it follows the pointer in 3D;
 * click, a second tap or a pinch opens it in the viewer to turn and zoom.
 */
export function MerchTee({ formUrl }: { formUrl: string }) {
  const reduced = useReducedMotion() ?? false;
  const [lifted, setLifted] = useState(false);
  const [open, setOpen] = useState(false);
  /** Floating at rest; it holds still once picked up, or for anyone who prefers less motion. */
  const idle = !lifted && !reduced;
  const [mounted, setMounted] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointerKind = useRef("mouse");
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const pinchFrom = useRef<number | null>(null);

  const spring = reduced ? { stiffness: 1000, damping: 100 } : { stiffness: 160, damping: 18, mass: 0.9 };
  const lift = useSpring(0, spring);
  const tiltX = useSpring(0, spring);
  const tiltY = useSpring(0, spring);

  const rotateX = useTransform<number, number>([lift, tiltX], ([l, t]) => FLOOR_TILT * (1 - l) + (6 + t) * l);
  const rotateY = useTransform<number, number>([lift, tiltY], ([l, t]) => t * l);
  const rotateZ = useTransform(lift, [0, 1], [-9, 0]);
  const y = useTransform(lift, [0, 1], ["0%", "-4%"]);
  const scale = useTransform(lift, [0, 1], [0.9, 1.04]);
  const shadowOpacity = useTransform(lift, [0, 1], [0.9, 0.35]);
  const shadowScale = useTransform(lift, [0, 1], [1, 0.62]);
  const shadowBlur = useTransform(lift, (l) => `blur(${10 + l * 18}px)`);
  const glareX = useTransform(tiltY, [-14, 14], [15, 85]);
  const glareY = useTransform(tiltX, [-11, 11], [85, 15]);
  const glareOpacity = useTransform(lift, [0, 1], [0.25, 1]);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    lift.set(lifted ? 1 : 0);
    if (!lifted) {
      tiltX.set(0);
      tiltY.set(0);
    }
  }, [lifted, lift, tiltX, tiltY]);

  // On touch screens a lifted tee settles back down when you tap anywhere else.
  useEffect(() => {
    if (!lifted || open) return;
    const drop = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && !stageRef.current?.contains(event.target as Node)) setLifted(false);
    };
    document.addEventListener("pointerdown", drop);
    return () => document.removeEventListener("pointerdown", drop);
  }, [lifted, open]);

  const onPointerDown = (event: ReactPointerEvent) => {
    pointerKind.current = event.pointerType;
    if (event.pointerType !== "touch") return;
    touches.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (touches.current.size === 2) pinchFrom.current = distance([...touches.current.values()]);
  };

  const onPointerMove = (event: ReactPointerEvent) => {
    if (event.pointerType === "mouse") {
      const box = event.currentTarget.getBoundingClientRect();
      tiltY.set(((event.clientX - box.left) / box.width - 0.5) * 28);
      tiltX.set(-((event.clientY - box.top) / box.height - 0.5) * 22);
      return;
    }
    if (!touches.current.has(event.pointerId)) return;
    touches.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    // Pinching the tee apart opens it up close.
    if (touches.current.size === 2 && pinchFrom.current && distance([...touches.current.values()]) / pinchFrom.current > 1.15) {
      pinchFrom.current = null;
      touches.current.clear();
      setLifted(true);
      setOpen(true);
    }
  };

  const onPointerEnd = (event: ReactPointerEvent) => {
    touches.current.delete(event.pointerId);
    if (touches.current.size < 2) pinchFrom.current = null;
  };

  const onClick = () => {
    // Touch: the first tap picks it up, the second looks closer. Mouse and keyboard go straight in.
    if (pointerKind.current !== "mouse" && !lifted) {
      setLifted(true);
      return;
    }
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setLifted(false);
    pointerKind.current = "mouse";
  };

  return (
    <>
      <div
        ref={stageRef}
        className="relative mx-auto aspect-[5/4] w-full max-w-lg touch-pan-y select-none [perspective:1100px]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerEnter={(event) => event.pointerType === "mouse" && setLifted(true)}
        onPointerLeave={(event) => {
          onPointerEnd(event);
          if (event.pointerType === "mouse") setLifted(false);
        }}
      >
        {/* The floor: a pool of warm light with the tee's shadow on it */}
        <div className="pointer-events-none absolute inset-x-[2%] top-[20%] h-[60%] [transform:rotateX(70deg)]" aria-hidden="true">
          <div className="absolute inset-0 rounded-[50%] bg-[radial-gradient(closest-side,rgba(245,208,138,0.32),rgba(249,115,22,0.14)_45%,rgba(56,189,248,0.08)_70%,transparent)]" />
          <div className="absolute inset-[12%] rounded-[50%] border border-dashed border-[#f5d08a]/25" />
          <div className="absolute inset-[28%] rounded-[50%] border border-white/10" />
        </div>
        {/* The shadow breathes with the float: smaller and fainter as the tee rises */}
        <motion.div
          className="pointer-events-none absolute inset-x-[18%] top-[44%] h-[20%]"
          animate={idle ? { scale: [1, 0.9, 1], opacity: [1, 0.75, 1] } : { scale: 1, opacity: 1 }}
          transition={idle ? { duration: FLOAT, repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }}
          aria-hidden="true"
        >
          <motion.div
            className="h-full w-full rounded-[50%] bg-black"
            style={{ opacity: shadowOpacity, scale: shadowScale, filter: shadowBlur }}
          />
        </motion.div>

        {/* Paint flecks that jump off the shirt as it is picked up */}
        {!reduced &&
          FLECKS.map((fleck, i) => (
            <motion.span
              key={i}
              className="pointer-events-none absolute left-1/2 top-1/2 rounded-full"
              style={{ width: fleck.size, height: fleck.size, backgroundColor: fleck.color, boxShadow: `0 0 14px ${fleck.color}` }}
              initial={false}
              animate={
                lifted
                  ? { x: fleck.x * 4.6, y: fleck.y * 4.6, opacity: 1, scale: 1 }
                  : { x: 0, y: 0, opacity: 0, scale: 0 }
              }
              transition={{ type: "spring", stiffness: 220, damping: 14, delay: lifted ? i * 0.03 : 0 }}
              aria-hidden="true"
            />
          ))}

        {/* It drops onto the floor when the section scrolls into view */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center [transform-style:preserve-3d]"
          initial={reduced ? false : { y: "-60%", opacity: 0 }}
          whileInView={{ y: "0%", opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 11, delay: 0.2 }}
        >
          <motion.button
            type="button"
            onClick={onClick}
            onFocus={(event) => event.currentTarget.matches(":focus-visible") && setLifted(true)}
            onBlur={() => !open && setLifted(false)}
            className="relative w-[78%] cursor-zoom-in rounded-3xl [transform-style:preserve-3d] focus-visible:outline-offset-8"
            style={{ rotateX, rotateY, rotateZ, y, scale, transformOrigin: "50% 50%" }}
            aria-label="Pick up the Hues That Heal 2.0 T-shirt and look closer"
          >
            {/* At rest it floats: a slow bob, a gentle sway and a breath, each on its own beat */}
            <motion.span
              className="relative block"
              animate={idle ? { y: [0, -12, 0], rotateZ: [-1.6, 1.6, -1.6], scale: [1, 1.03, 1] } : { y: 0, rotateZ: 0, scale: 1 }}
              transition={
                idle
                  ? {
                      y: { duration: FLOAT, repeat: Infinity, ease: "easeInOut" },
                      scale: { duration: FLOAT, repeat: Infinity, ease: "easeInOut" },
                      rotateZ: { duration: FLOAT * 1.6, repeat: Infinity, ease: "easeInOut" },
                    }
                  : { type: "spring", stiffness: 160, damping: 18 }
              }
            >
              <Image
                src={TEE}
                alt="Black Hues That Heal 2.0 T-shirt"
                width={TEE_W}
                height={TEE_H}
                sizes="(min-width: 1024px) 30rem, 80vw"
                draggable={false}
                className="pointer-events-none h-auto w-full drop-shadow-[0_18px_30px_rgba(0,0,0,0.5)]"
              />
              <Glare x={glareX} y={glareY} opacity={glareOpacity} />
            </motion.span>
          </motion.button>
        </motion.div>
      </div>

      {mounted && createPortal(<AnimatePresence>{open && <TeeViewer onClose={close} formUrl={formUrl} />}</AnimatePresence>, document.body)}
    </>
  );
}

/** Full screen: drag to turn the tee in 3D, pinch, scroll or double-tap to zoom. */
function TeeViewer({ onClose, formUrl }: { onClose: () => void; formUrl: string }) {
  const reduced = useReducedMotion() ?? false;
  const spring = reduced ? { stiffness: 1000, damping: 100 } : { stiffness: 150, damping: 20 };
  const turnX = useSpring(0, spring);
  const turnY = useSpring(0, spring);
  const zoom = useSpring(1, reduced ? spring : { stiffness: 260, damping: 28 });
  const target = useRef({ x: 0, y: 0, z: 1 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ from: number; zoom: number } | null>(null);
  const lastTap = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const glareX = useTransform(turnY, [-60, 60], [90, 10]);
  const glareY = useTransform(turnX, [-35, 35], [10, 90]);
  const shadowX = useTransform(turnY, [-60, 60], ["12%", "-12%"]);

  const setZoom = (value: number) => {
    target.current.z = clamp(value, 1, MAX_ZOOM);
    zoom.set(target.current.z);
  };
  const setTurn = (x: number, y: number) => {
    target.current.x = clamp(x, -35, 35);
    target.current.y = clamp(y, -60, 60);
    turnX.set(target.current.x);
    turnY.set(target.current.y);
  };
  const reset = () => {
    setTurn(0, 0);
    setZoom(1);
  };
  const toggleZoom = () => setZoom(target.current.z > 1.2 ? 1 : 2);

  // Escape closes, arrows turn, + and - zoom; the page behind stays still while it is open.
  useEffect(() => {
    const returnTo = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      const { x, y, z } = target.current;
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowLeft") setTurn(x, y - 12);
      else if (event.key === "ArrowRight") setTurn(x, y + 12);
      else if (event.key === "ArrowUp") setTurn(x + 8, y);
      else if (event.key === "ArrowDown") setTurn(x - 8, y);
      else if (event.key === "+" || event.key === "=") setZoom(z + 0.4);
      else if (event.key === "-") setZoom(z - 0.4);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      returnTo?.focus?.();
    };
  }, []);

  // Scroll wheel (and trackpad pinch, which arrives as ctrl + wheel) zooms.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setZoom(target.current.z * Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015)));
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, []);

  const onPointerDown = (event: ReactPointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2) pinch.current = { from: distance([...pointers.current.values()]), zoom: target.current.z };
    if (event.pointerType !== "mouse") {
      const now = performance.now();
      if (now - lastTap.current < 280) toggleZoom();
      lastTap.current = now;
    }
  };

  const onPointerMove = (event: ReactPointerEvent) => {
    const before = pointers.current.get(event.pointerId);
    if (!before) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size >= 2 && pinch.current) {
      setZoom(pinch.current.zoom * (distance([...pointers.current.values()]) / pinch.current.from));
    } else if (pointers.current.size === 1) {
      const slow = 1 / target.current.z;
      setTurn(target.current.x - (event.clientY - before.y) * 0.35 * slow, target.current.y + (event.clientX - before.x) * 0.45 * slow);
    }
  };

  const onPointerEnd = (event: ReactPointerEvent) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };

  const control =
    "grid size-12 place-items-center rounded-full border border-white/20 bg-white/5 text-xl font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#06102e]";

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col bg-[#040b24]/92 text-white backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Hues That Heal 2.0 T-shirt, up close"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.3 }}
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(249,115,22,0.4),rgba(56,189,248,0.22)_55%,transparent)] blur-3xl" aria-hidden="true" />

      <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.36em] text-[#f5d08a]">Merch &middot; coming soon</p>
          <p className="font-display mt-2 text-2xl font-bold sm:text-3xl">Hues That Heal 2.0 tee</p>
        </div>
        <button ref={closeRef} type="button" onClick={onClose} className={control} aria-label="Close">
          &times;
        </button>
      </div>

      <div
        ref={stageRef}
        className="relative flex min-h-0 flex-1 cursor-grab touch-none select-none items-center justify-center [perspective:1200px] active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onDoubleClick={toggleZoom}
      >
        <motion.div
          className="pointer-events-none absolute bottom-[8%] left-1/2 h-[7%] w-[46vmin] -translate-x-1/2 rounded-[50%] bg-black/70 blur-2xl"
          style={{ x: shadowX }}
          aria-hidden="true"
        />
        {/* Picked up off the floor: it rises from lying flat to facing you */}
        <motion.div
          className="[transform-style:preserve-3d]"
          initial={reduced ? false : { rotateX: FLOOR_TILT, scale: 0.6, y: "30%", opacity: 0 }}
          animate={{ rotateX: 0, scale: 1, y: "0%", opacity: 1 }}
          exit={reduced ? undefined : { rotateX: FLOOR_TILT, scale: 0.6, y: "30%", opacity: 0 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 16 }}
        >
          <motion.div className="relative w-[min(82vw,68vh)] [transform-style:preserve-3d]" style={{ rotateX: turnX, rotateY: turnY, scale: zoom }}>
            <Image
              src={TEE}
              alt="Black Hues That Heal 2.0 T-shirt"
              width={TEE_W}
              height={TEE_H}
              sizes="(min-width: 768px) 68vh, 82vw"
              priority
              draggable={false}
              className="pointer-events-none h-auto w-full drop-shadow-[0_40px_60px_rgba(0,0,0,0.6)]"
            />
            <Glare x={glareX} y={glareY} opacity={1} />
          </motion.div>
        </motion.div>
      </div>

      <div className="flex flex-col items-center gap-4 px-5 pb-6 sm:pb-8">
        <p className="text-center text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-white/55">
          Drag to turn &middot; pinch, scroll or double-tap to zoom
        </p>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setZoom(target.current.z - 0.5)} className={control} aria-label="Zoom out">
            &minus;
          </button>
          <button type="button" onClick={reset} className={`${control} w-auto px-5 text-sm`}>
            Reset
          </button>
          <button type="button" onClick={() => setZoom(target.current.z + 0.5)} className={control} aria-label="Zoom in">
            +
          </button>
          <a
            href={formUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#f5d08a] px-6 text-sm font-bold text-[#1a140c] shadow-[0_16px_40px_rgba(245,184,46,0.35)] transition hover:scale-105"
          >
            Join the list <span aria-hidden="true">&rarr;</span>
          </a>
        </div>
      </div>
    </motion.div>
  );
}
