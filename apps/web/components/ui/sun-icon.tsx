import { forwardRef, useImperativeHandle } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate } from "motion/react";

const SunIcon = forwardRef<AnimatedIconHandle, AnimatedIconProps>(
  (
    { size = 24, color = "currentColor", strokeWidth = 2, className = "" },
    ref,
  ) => {
    const [scope, animate] = useAnimate();

    const start = async () => {
      animate(".sun-rays", { rotate: 90 }, { duration: 0.6, ease: "easeInOut" });
      animate(
        ".sun-core",
        { scale: [1, 0.8, 1] },
        { duration: 0.6, ease: "easeInOut" },
      );
    };

    const stop = () => {
      animate(".sun-rays", { rotate: 0 }, { duration: 0.3, ease: "easeOut" });
      animate(".sun-core", { scale: 1 }, { duration: 0.2, ease: "easeOut" });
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
        <motion.circle
          className="sun-core"
          style={{ transformOrigin: "50% 50%" }}
          cx="12"
          cy="12"
          r="4"
        />
        <motion.path
          className="sun-rays"
          style={{ transformOrigin: "50% 50%" }}
          d="M3 12h3m12 0h3m-9 -9v3m0 12v3M5.6 5.6l2.2 2.2m10.6 -2.2l-2.2 2.2m2.2 10.6l-2.2 -2.2m-10.6 2.2l2.2 -2.2"
        />
      </motion.svg>
    );
  },
);

SunIcon.displayName = "SunIcon";

export default SunIcon;
