"use client";

import { useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import MoonIcon from "@/components/ui/moon-icon";
import SunIcon from "@/components/ui/sun-icon";
import type { AnimatedIconHandle } from "@/components/ui/types";

// Icon button in the site header that flips between light and dark. It shows the theme it
// switches *to* (moon in light, sun in dark). Both icons are rendered and CSS picks one, so the
// server render never mismatches the stored theme; hovering the button plays the visible icon.
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const sunRef = useRef<AnimatedIconHandle>(null);
  const moonRef = useRef<AnimatedIconHandle>(null);
  const reduceMotion = useReducedMotion();

  const start = () => {
    if (reduceMotion) return;
    sunRef.current?.startAnimation();
    moonRef.current?.startAnimation();
  };
  const stop = () => {
    sunRef.current?.stopAnimation();
    moonRef.current?.stopAnimation();
  };

  return (
    <Button
      size="icon"
      variant="ghost"
      className="rounded-full text-muted-foreground hover:text-foreground"
      aria-label="Toggle dark mode"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      onMouseEnter={start}
      onMouseLeave={stop}
      onFocus={start}
      onBlur={stop}
    >
      {/* pointer-events-none: the icons' own hover handlers would stop them mid-button. */}
      <span aria-hidden="true" className="pointer-events-none inline-flex">
        <MoonIcon ref={moonRef} size={20} strokeWidth={1.5} className="dark:hidden" />
        <SunIcon ref={sunRef} size={20} strokeWidth={1.5} className="hidden dark:block" />
      </span>
    </Button>
  );
}
