"use client";

import { motion, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

/** The most a tap may enlarge an image on a touch screen. */
const TOUCH_POP = 1.03;
/** Space a tapped image keeps from each side of the screen, in pixels. */
const EDGE = 8;

/**
 * How far a tap can enlarge this element and still keep both sides on screen.
 * Measured as it is right now, so any animation around it (a gentle breathe, a float) is already counted.
 */
function fittingPop(element: HTMLElement, pop: number) {
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0) return 1;
  const centre = rect.left + rect.width / 2;
  const room = Math.min(centre - EDGE, window.innerWidth - EDGE - centre);
  const fits = (2 * room) / rect.width;
  return Math.max(1, Math.min(pop, TOUCH_POP, fits));
}

/**
 * Wraps an image so it pops forward on hover and tilts toward the cursor,
 * then springs back when the pointer leaves. Touch screens get a tap pop.
 */
export function InteractiveImage({
  children,
  className = "",
  pop = 1.15,
  tilt = 12,
}: {
  children: ReactNode;
  className?: string;
  /** Scale while hovered. */
  pop?: number;
  /** Maximum tilt in degrees while hovered. */
  tilt?: number;
}) {
  const reduced = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  const [active, setActive] = useState(false);
  const rotateX = useSpring(0, { stiffness: 220, damping: 18 });
  const rotateY = useSpring(0, { stiffness: 220, damping: 18 });
  /** Touch screens only: the tap pop, sized on each tap to what fits on screen. */
  const tapScale = useSpring(1, { stiffness: 240, damping: 18 });

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  if (reduced) return <div className={className}>{children}</div>;

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!finePointer) return;
    const rect = event.currentTarget.getBoundingClientRect();
    rotateY.set(((event.clientX - rect.left) / rect.width - 0.5) * tilt * 2);
    rotateX.set(-((event.clientY - rect.top) / rect.height - 0.5) * tilt * 2);
  };

  return (
    <motion.div
      className={`relative ${className}`}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 900,
        ...(finePointer ? {} : { scale: tapScale }),
        zIndex: active ? 40 : undefined,
        filter: "drop-shadow(0 0 0 rgba(0,0,0,0)) brightness(1)",
      }}
      whileHover={finePointer ? { scale: pop, filter: "drop-shadow(0 30px 45px rgba(0,0,0,0.45)) brightness(1.06)" } : undefined}
      // On phones the images already fill the width, so a tap only enlarges as far as keeps both sides on screen.
      onPointerDown={(event) => {
        if (!finePointer) tapScale.set(fittingPop(event.currentTarget, pop));
      }}
      onPointerUp={() => tapScale.set(1)}
      onPointerCancel={() => tapScale.set(1)}
      onPointerLeave={() => tapScale.set(1)}
      transition={{ type: "spring", stiffness: 240, damping: 18 }}
      onHoverStart={() => setActive(true)}
      onHoverEnd={() => {
        setActive(false);
        rotateX.set(0);
        rotateY.set(0);
      }}
      onPointerMove={onPointerMove}
    >
      {children}
    </motion.div>
  );
}
