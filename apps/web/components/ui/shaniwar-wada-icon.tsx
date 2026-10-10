"use client";

import { forwardRef, useCallback, useImperativeHandle } from "react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";

// Pune's landmark: the fort gate between two bastions. Driven through its handle (e.g. by a
// City link's hover/focus): the flag rises up its pole. Stays still under reduced motion.
const ShaniwarWadaIcon = forwardRef<AnimatedIconHandle, AnimatedIconProps>(
  ({ size = 24, color = "currentColor", strokeWidth = 2, className = "" }, ref) => {
    const [scope, animate] = useAnimate();
    const reduceMotion = useReducedMotion();

    const start = useCallback(() => {
      if (reduceMotion) return;
      animate(".wada-flag", { y: [3, 0], opacity: [0, 1] }, { duration: 0.45, ease: "easeOut" });
    }, [animate, reduceMotion]);

    const stop = useCallback(() => {
      animate(".wada-flag", { y: 0, opacity: 1 }, { duration: 0.2, ease: "easeInOut" });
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
        <path d="M4 21V10.5h1.5v1h1v-1H8V21" />
        <path d="M16 21V10.5h1.5v1h1v-1H20V21" />
        <path d="M8 14h8" />
        <path d="M10 21v-3.5a2 2 0 0 1 4 0V21" />
        <path d="M12 14V5" />
        <motion.path className="wada-flag" d="M12 5l4 1.5L12 8" />
      </motion.svg>
    );
  },
);

ShaniwarWadaIcon.displayName = "ShaniwarWadaIcon";
export default ShaniwarWadaIcon;
