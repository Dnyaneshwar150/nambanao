"use client";

import { Dialog } from "@base-ui/react/dialog";
import type { Photo } from "@repo/shared";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef } from "react";

// How far a finger must travel sideways, in px, to count as a swipe to the next/previous Photo.
const SWIPE_PX = 50;

const NAV_BUTTON =
  "absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-background/80 text-foreground shadow-md transition-colors hover:bg-background disabled:invisible";

// A Gallery's Photos full size, one at a time. Open while `index` is a number; `onIndexChange`
// moves between Photos (arrows, ←/→ keys, swiping) and `onClose` closes it (the close button,
// Escape, or a click outside the Photo).
export function PhotoLightbox({
  photos,
  index,
  onIndexChange,
  onClose,
  businessName,
}: {
  photos: Photo[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  businessName: string;
}) {
  const swipeStart = useRef<number | null>(null);
  // Set by a swipe, so the click the browser sends after it doesn't count as a click outside.
  const swiped = useRef(false);
  const photo = index === null ? undefined : photos[index];
  const hasPrev = index !== null && index > 0;
  const hasNext = index !== null && index < photos.length - 1;

  const prev = () => hasPrev && onIndexChange(index - 1);
  const next = () => hasNext && onIndexChange(index + 1);

  return (
    <Dialog.Root open={photo !== undefined} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/85 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          aria-label={`${businessName} photos`}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") prev();
            if (e.key === "ArrowRight") next();
          }}
          onPointerDown={(e) => {
            swipeStart.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (swipeStart.current === null) return;
            const dx = e.clientX - swipeStart.current;
            swipeStart.current = null;
            swiped.current = Math.abs(dx) > SWIPE_PX;
            if (dx > SWIPE_PX) prev();
            if (dx < -SWIPE_PX) next();
          }}
          onClick={(e) => {
            if (!swiped.current && e.target === e.currentTarget) onClose();
            swiped.current = false;
          }}
          className="fixed inset-0 z-50 flex touch-pan-y items-center justify-center p-4 outline-none transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 sm:p-12"
        >
          {photo && (
            <>
              {/* Plain <img>: Photos come from the CDN as they are, without next/image remote config. */}
              <img
                src={photo.url}
                alt={`${businessName} photo ${index! + 1} of ${photos.length}`}
                draggable={false}
                className="max-h-full max-w-full rounded-lg object-contain select-none"
              />
              <p className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-background/80 px-3 py-1 text-xs font-medium tabular-nums">
                {index! + 1} / {photos.length}
              </p>
              <button type="button" aria-label="Previous photo" onClick={prev} disabled={!hasPrev} className={`${NAV_BUTTON} left-2 sm:left-4`}>
                <ChevronLeft className="size-5" />
              </button>
              <button type="button" aria-label="Next photo" onClick={next} disabled={!hasNext} className={`${NAV_BUTTON} right-2 sm:right-4`}>
                <ChevronRight className="size-5" />
              </button>
              <Dialog.Close
                aria-label="Close"
                className="absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-background/80 text-foreground shadow-md transition-colors hover:bg-background"
              >
                <X className="size-5" />
              </Dialog.Close>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
