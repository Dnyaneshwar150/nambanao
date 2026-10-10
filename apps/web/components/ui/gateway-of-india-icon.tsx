"use client";

import { forwardRef, useCallback, useImperativeHandle } from "react";
import { motion, stagger, useAnimate, useReducedMotion } from "motion/react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";

// Mumbai's landmark. Driven through its handle (e.g. by a City link's hover/focus): the three
// domes lift one after another. Stays still under reduced motion.
const GatewayOfIndiaIcon = forwardRef<AnimatedIconHandle, AnimatedIconProps>(
  ({ size = 24, color = "currentColor", strokeWidth = 2, className = "" }, ref) => {
    const [scope, animate] = useAnimate();
    const reduceMotion = useReducedMotion();

    const start = useCallback(() => {
      if (reduceMotion) return;
      animate(
        ".gateway-dome",
        { y: -1.5 },
        { duration: 0.3, ease: "backOut", delay: stagger(0.08) },
      );
    }, [animate, reduceMotion]);

    const stop = useCallback(() => {
      animate(".gateway-dome", { y: 0 }, { duration: 0.25, ease: "easeInOut" });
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
        <path d="M4 21V10h16v11" />
        <path d="M3 10h18" />
        <path d="M9.5 21v-5.5a2.5 2.5 0 0 1 5 0V21" />
        <path d="M6 16v-1.5a1 1 0 0 1 2 0V16" />
        <path d="M16 16v-1.5a1 1 0 0 1 2 0V16" />
        <motion.path className="gateway-dome" d="M5 10V7.5a1.5 1.5 0 0 1 3 0V10" />
        <motion.path className="gateway-dome" d="M10 10V7a2 2 0 0 1 4 0v3" />
        <motion.path className="gateway-dome" d="M16 10V7.5a1.5 1.5 0 0 1 3 0V10" />
      </motion.svg>
    );
  },
);

GatewayOfIndiaIcon.displayName = "GatewayOfIndiaIcon";
export default GatewayOfIndiaIcon;
