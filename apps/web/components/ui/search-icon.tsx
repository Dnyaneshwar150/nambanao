import { forwardRef, useImperativeHandle } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate } from "motion/react";

const SearchIcon = forwardRef<AnimatedIconHandle, AnimatedIconProps>(
  (
    { size = 24, color = "currentColor", strokeWidth = 2, className = "" },
    ref,
  ) => {
    const [scope, animate] = useAnimate();

    const start = async () => {
      await animate(
        ".search",
        { x: [0, -2, 2, 0], y: [0, -2, 1, 0], rotate: [0, -10, 8, 0] },
        { duration: 0.7, ease: "easeInOut" },
      );
    };

    const stop = () => {
      animate(".search", { x: 0, y: 0, rotate: 0 }, { duration: 0.2, ease: "easeOut" });
    };

    useImperativeHandle(ref, () => ({
      startAnimation: start,
      stopAnimation: stop,
    }));

    return (
      <motion.svg
        ref={scope}
        onHoverStart={start}
        onHoverEnd={stop}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${className} cursor-pointer`}
        style={{ overflow: "visible" }}
      >
        <motion.path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <motion.g className="search" style={{ transformOrigin: "40% 40%" }}>
          <motion.circle cx="10" cy="10" r="7" />
          <motion.path d="M21 21l-6 -6" />
        </motion.g>
      </motion.svg>
    );
  },
);

SearchIcon.displayName = "SearchIcon";

export default SearchIcon;
