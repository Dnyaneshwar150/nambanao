"use client";

import { forwardRef, useCallback, useImperativeHandle } from "react";
import { motion, stagger, useAnimate, useReducedMotion } from "motion/react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";

// Bengaluru's landmark: the domed legislature on its colonnade. Driven through its handle
// (e.g. by a City link's hover/focus): the columns draw in left to right. Stays still under
// reduced motion.
const VidhanaSoudhaIcon = forwardRef<AnimatedIconHandle, AnimatedIconProps>(
  ({ size = 24, color = "currentColor", strokeWidth = 2, className = "" }, ref) => {
    const [scope, animate] = useAnimate();
    const reduceMotion = useReducedMotion();

    const start = useCallback(() => {
      if (reduceMotion) return;
      animate(
        ".soudha-column",
        { pathLength: [0, 1] },
        { duration: 0.3, ease: "easeOut", delay: stagger(0.08) },
      );
    }, [animate, reduceMotion]);

    const stop = useCallback(() => {
      animate(".soudha-column", { pathLength: 1 }, { duration: 0.2, ease: "easeInOut" });
    }, [animate]);

    useImperativeHandle(ref, () => ({ startAnimation: start, stopAnimation: stop }));

    return (
      <motion.svg
        ref={scope}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
      >
        <path d="M3 21h18" />
        <path d="M4 21v-8h16v8" />
        <path d="M3 13h18" />
        <path d="M9 13v-2.5h6V13" />
        <path d="M9 10.5a3 3 0 0 1 6 0" />
        <path d="M12 7.5V5.5" />
        <path d="M5 13v-.5a1.5 1.5 0 0 1 3 0v.5" />
        <path d="M16 13v-.5a1.5 1.5 0 0 1 3 0v.5" />
        <motion.path className="soudha-column" d="M7 21v-5" />
        <motion.path className="soudha-column" d="M10 21v-5" />
        <motion.path className="soudha-column" d="M14 21v-5" />
        <motion.path className="soudha-column" d="M17 21v-5" />
      </motion.svg>
    );
  },
);

VidhanaSoudhaIcon.displayName = "VidhanaSoudhaIcon";
export default VidhanaSoudhaIcon;
