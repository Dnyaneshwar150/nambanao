"use client";

import { useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRef, type ComponentProps, type ReactNode } from "react";
import type { AnimatedIcon } from "@/components/ui/animated-icon";
import type { AnimatedIconHandle } from "@/components/ui/types";

type HoverIconLinkProps = Omit<ComponentProps<typeof Link>, "children"> & {
  Icon: AnimatedIcon;
  iconSize?: number;
  iconClassName?: string;
  children: ReactNode;
};

// A Next.js Link with a decorative hover icon before its text. Hovering or focusing anywhere
// on the link plays the icon's animation (not only when the pointer is over the icon itself);
// nothing animates under reduced motion. Must be used from a client component, since `Icon`
// is a component and can't be passed from a Server Component.
// `iconClassName` styles the icon alone (e.g. a different colour from the link text).
export function HoverIconLink({
  Icon,
  iconSize = 18,
  iconClassName = "",
  children,
  ...linkProps
}: HoverIconLinkProps) {
  const iconRef = useRef<AnimatedIconHandle>(null);
  const reduceMotion = useReducedMotion();
  const start = () => {
    if (!reduceMotion) iconRef.current?.startAnimation();
  };
  const stop = () => iconRef.current?.stopAnimation();

  return (
    <Link {...linkProps} onMouseEnter={start} onMouseLeave={stop} onFocus={start} onBlur={stop}>
      {/* pointer-events-none: the icon's own hover handlers would stop it mid-link. */}
      <span aria-hidden="true" className={`pointer-events-none inline-flex ${iconClassName}`}>
        <Icon ref={iconRef} size={iconSize} strokeWidth={1.5} />
      </span>
      {children}
    </Link>
  );
}
