import type { ForwardRefExoticComponent, RefAttributes } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";

// Any hover icon component (registry or our own), for icon maps and `Icon` props. Kept out of
// types.ts because every `shadcn add` from the icon registry overwrites that file.
export type AnimatedIcon = ForwardRefExoticComponent<
  AnimatedIconProps & RefAttributes<AnimatedIconHandle>
>;
