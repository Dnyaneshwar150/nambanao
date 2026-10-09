"use client";

import { useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { cn } from "cn";
import type { Category } from "@repo/shared";
import { buttonVariants } from "@/components/ui/button";

const ALL: Category = { categoryId: 0, categoryName: "All" };

// Clickable category pills, wrapped onto as many rows as needed so all are visible. Rendered
// by CategoryList with the categories from the API; the highlight slides to the clicked pill
// and the pill dips on press.
export function CategoryPills({ categories }: { categories: Category[] }) {
  const [selectedId, setSelectedId] = useState(ALL.categoryId);

  function selectCategory(categoryId: number) {
    setSelectedId(categoryId);
    // TODO: fetch the business list filtered by this category (0 = all categories).
  }

  return (
    <MotionConfig reducedMotion="user">
      <nav aria-label="Categories" className="rounded-3xl bg-muted px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          {[ALL, ...categories].map((category) => {
            const selected = category.categoryId === selectedId;
            return (
              <motion.button
                key={category.categoryId}
                type="button"
                aria-pressed={selected}
                onClick={() => selectCategory(category.categoryId)}
                whileTap={{ scale: 0.92 }}
                className={cn(
                  buttonVariants({ size: "sm", variant: "ghost" }),
                  "relative rounded-full font-semibold",
                  selected && "text-primary-foreground hover:bg-transparent hover:text-primary-foreground",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="category-pill-highlight"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    className="absolute inset-0 rounded-full bg-primary"
                  />
                )}
                <span className="relative">{category.categoryName}</span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </MotionConfig>
  );
}
