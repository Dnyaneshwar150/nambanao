import { forwardRef, useImperativeHandle } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate } from "motion/react";

const MoonIcon = forwardRef<AnimatedIconHandle, AnimatedIconProps>(
  (
    { size = 24, color = "currentColor", strokeWidth = 2, className = "" },
    ref,
  ) => {
    const [scope, animate] = useAnimate();

    const start = async () => {
      await animate(
        ".moon",
        { rotate: [0, -25, 12, -6, 0] },
        { duration: 0.8, ease: "easeInOut" },
      );
    };

    const stop = () => {
      animate(".moon", { rotate: 0 }, { duration: 0.2, ease: "easeOut" });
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
        <motion.path
          className="moon"
          style={{ transformOrigin: "50% 50%" }}
          d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.007 9.98a9 9 0 1 1 -7.4 -9.98z"
        />
      </motion.svg>
    );
  },
);

MoonIcon.displayName = "MoonIcon";

export default MoonIcon;
