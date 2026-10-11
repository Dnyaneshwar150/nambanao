"use client";

import type { CatalogueCity } from "@repo/shared";
import { useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { CityNav } from "@/components/city-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import SearchIcon from "@/components/ui/search-icon";
import type { AnimatedIconHandle } from "@/components/ui/types";

// The site header's first row: `children` (brand and visitor chip, server-rendered) on the
// left; links to `cities`, a search button and the theme toggle on the right. The search button
// opens a full-width "Search businesses" row underneath; Escape or the button again closes it.
export function HeaderTopRow({ cities, children }: { cities: CatalogueCity[]; children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const iconRef = useRef<AnimatedIconHandle>(null);
  const reduceMotion = useReducedMotion();

  const startIcon = () => {
    if (!reduceMotion) iconRef.current?.startAnimation();
  };
  const stopIcon = () => iconRef.current?.stopAnimation();

  const closeSearch = () => {
    setSearchOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {children}
        <div className="ml-auto flex items-center gap-2">
          <CityNav cities={cities} />
          <Button
            ref={buttonRef}
            size="icon"
            variant="ghost"
            className="rounded-full text-muted-foreground hover:text-foreground aria-expanded:text-foreground"
            aria-label="Search businesses"
            aria-expanded={searchOpen}
            aria-controls="site-search"
            onClick={() => setSearchOpen((open) => !open)}
            onMouseEnter={startIcon}
            onMouseLeave={stopIcon}
            onFocus={startIcon}
            onBlur={stopIcon}
          >
            {/* pointer-events-none: the icon's own hover handlers would stop it mid-button. */}
            <span aria-hidden="true" className="pointer-events-none inline-flex">
              <SearchIcon ref={iconRef} size={20} strokeWidth={1.5} />
            </span>
          </Button>
          <ThemeToggle />
        </div>
      </div>

      {searchOpen && (
        // Not wired to the API yet, so submitting does nothing.
        <form
          id="site-search"
          role="search"
          onSubmit={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === "Escape") closeSearch();
          }}
          className="animate-in fade-in slide-in-from-top-2 duration-200 motion-reduce:animate-none"
        >
          <label className="flex h-12 items-center gap-3 rounded-full border border-input bg-background px-4 text-muted-foreground transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
            <span aria-hidden="true" className="pointer-events-none inline-flex shrink-0">
              <SearchIcon size={20} strokeWidth={1.5} />
            </span>
            <span className="sr-only">Search businesses</span>
            <input
              type="search"
              name="q"
              autoFocus
              autoComplete="off"
              placeholder="Search businesses"
              className="h-full w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
        </form>
      )}
    </>
  );
}
