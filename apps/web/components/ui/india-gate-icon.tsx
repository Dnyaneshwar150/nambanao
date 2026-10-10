"use client";

import { forwardRef, useCallback, useImperativeHandle } from "react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";

// Delhi's landmark: the war-memorial arch with its flame beneath. Driven through its handle
// (e.g. by a City link's hover/focus): the flame flickers. Stays still under reduced motion.
const IndiaGateIcon = forwardRef<AnimatedIconHandle, AnimatedIconProps>(
  ({ size = 24, color = "currentColor", strokeWidth = 2, className = "" }, ref) => {
    const [scope, animate] = useAnimate();
    const reduceMotion = useReducedMotion();

    const start = useCallback(() => {
      if (reduceMotion) return;
      animate(
        ".gate-flame",
        { scaleY: [1, 1.35, 0.9, 1.2, 1] },
        { duration: 0.7, ease: "easeInOut", repeat: 1 },
      );
    }, [animate, reduceMotion]);

    const stop = useCallback(() => {
      animate(".gate-flame", { scaleY: 1 }, { duration: 0.2, ease: "easeOut" });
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
        <path d="M4 21h16" />
        <path d="M6 21V8h12v13" />
        <path d="M5 8h14" />
        <path d="M7.5 8V5.5h9V8" />
        <path d="M10 5.5a2 2 0 0 1 4 0" />
        <path d="M9.5 21v-6.5a2.5 2.5 0 0 1 5 0V21" />
        <motion.path
          className="gate-flame"
          style={{ originY: 1 }}
          d="M12 19.5c-.9-.6-.9-1.8 0-2.75c.9.95.9 2.15 0 2.75z"
        />
      </motion.svg>
    );
  },
);

IndiaGateIcon.displayName = "IndiaGateIcon";
export default IndiaGateIcon;
