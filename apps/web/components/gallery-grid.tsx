"use client";

import { Dialog } from "@base-ui/react/dialog";
import { GALLERY_MAX_PHOTOS, PHOTO_CONTENT_TYPES, photoFileProblem, type Photo } from "@repo/shared";
import { Check, LoaderCircle, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { businessChanged } from "@/app/(site)/my-businesses/actions";
import { PhotoLightbox } from "@/components/photo-lightbox";
import { deletePhotos, uploadPhoto } from "@/lib/api-client";
import { DANGER_BUTTON, GHOST_BUTTON } from "@/lib/form-styles";

const ACCEPT = Object.keys(PHOTO_CONTENT_TYPES).join(",");

// A Business's Gallery as a 3-column grid of square Photos, oldest first; tapping one opens the
// lightbox. With `businessId` (the Owner view) the Owner can also edit it: a dashed "Add Photo"
// tile comes first (hidden when the Gallery is full) and uploads the picked files one after
// another, up to the limit (saying so when some don't fit); Select mode ticks Photos and deletes
// them after a confirmation. Each change expires the cached public pages and refreshes this one so
// the header's Photo count follows. A 401 sends the Owner to log in.
export function GalleryGrid({
  photos: initialPhotos,
  businessName,
  businessId,
}: {
  photos: Photo[];
  businessName: string;
  businessId?: number;
}) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState(initialPhotos);
  const [open, setOpen] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string>();

  const editable = businessId !== undefined;
  const full = photos.length >= GALLERY_MAX_PHOTOS;

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = [...(e.target.files ?? [])];
    e.target.value = "";
    const room = GALLERY_MAX_PHOTOS - photos.length;
    const files = picked.slice(0, room);
    if (businessId === undefined || files.length === 0) return;
    setError(undefined);
    const problem = files.map(photoFileProblem).find(Boolean);
    if (problem) return setError(problem);

    setUploading(true);
    let failure: string | undefined;
    for (const file of files) {
      const result = await uploadPhoto(businessId, file);
      if (result.ok) {
        setPhotos((current) => [...current, result.data]);
        continue;
      }
      if (result.status === 401) return router.push("/?login=1");
      failure = result.message;
      break;
    }
    setUploading(false);
    if (failure) setError(failure);
    else if (picked.length > room) {
      setError(`Only ${room} of the ${picked.length} Photos fit; a Gallery holds ${GALLERY_MAX_PHOTOS}.`);
    }
    await refresh();
  }

  // After a change: expires the cached public pages, then re-renders this one (the header's count).
  async function refresh() {
    await businessChanged();
    router.refresh();
  }

  function toggle(id: number) {
    setSelected((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  function stopSelecting() {
    setSelecting(false);
    setSelected(new Set());
  }

  async function onDelete() {
    if (businessId === undefined) return;
    setError(undefined);
    setDeleting(true);
    const result = await deletePhotos(businessId, [...selected]);
    setDeleting(false);
    setConfirmOpen(false);
    if (result.ok) {
      setPhotos((current) => current.filter((photo) => !selected.has(photo.id)));
      stopSelecting();
      return refresh();
    }
    if (result.status === 401) return router.push("/?login=1");
    setError(result.message);
  }

  return (
    <section aria-label="Gallery">
      {editable && (
        <div className="mb-3 flex min-h-11 flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground tabular-nums">
            {photos.length} / {GALLERY_MAX_PHOTOS} Photos
            {full && !selecting && " · the Gallery is full; delete one to add another"}
          </p>
          {selecting ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{selected.size} selected</span>
              <button type="button" onClick={stopSelecting} className={GHOST_BUTTON}>
                Cancel
              </button>
              <button type="button" onClick={() => setConfirmOpen(true)} disabled={selected.size === 0} className={DANGER_BUTTON}>
                Delete
              </button>
            </div>
          ) : (
            photos.length > 0 && (
              <button type="button" onClick={() => setSelecting(true)} disabled={uploading} className={GHOST_BUTTON}>
                Select
              </button>
            )
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="mb-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {!editable && photos.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">
          No Photos yet
        </p>
      ) : (
        <ul className="grid grid-cols-3 gap-1">
          {editable && !full && !selecting && (
            <li className="aspect-square">
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
                className="flex size-full flex-col items-center justify-center gap-1.5 rounded-sm border-2 border-dashed border-border text-sm font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-60"
              >
                {uploading ? <LoaderCircle className="size-6 animate-spin" /> : <Plus className="size-6" />}
                {uploading ? "Uploading…" : "Add Photo"}
              </button>
              <input ref={fileInput} type="file" accept={ACCEPT} multiple onChange={onPick} className="hidden" />
            </li>
          )}
          {photos.map((photo, index) => {
            const isSelected = selected.has(photo.id);
            return (
              <li key={photo.id} className="relative aspect-square overflow-hidden bg-muted">
                {/* Plain <img>: Photos come from the CDN as they are, without next/image remote config. */}
                <img
                  src={photo.url}
                  alt={`${businessName} photo ${index + 1}`}
                  loading={index < 6 ? "eager" : "lazy"}
                  className="size-full object-cover"
                />
                {selecting ? (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isSelected}
                    aria-label={`Select Photo ${index + 1}`}
                    onClick={() => toggle(photo.id)}
                    className={`absolute inset-0 flex items-start justify-end p-2 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset ${isSelected ? "bg-foreground/30 ring-3 ring-primary ring-inset" : "hover:bg-foreground/10"}`}
                  >
                    <span
                      className={`grid size-6 place-items-center rounded-full border-2 ${isSelected ? "border-primary bg-primary text-primary-foreground" : "border-background bg-foreground/30"}`}
                    >
                      {isSelected && <Check className="size-4" />}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label={`Open Photo ${index + 1}`}
                    onClick={() => setOpen(index)}
                    className="absolute inset-0 transition-colors hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}

      <PhotoLightbox photos={photos} index={open} onIndexChange={setOpen} onClose={() => setOpen(null)} businessName={businessName} />

      {editable && (
        <Dialog.Root open={confirmOpen} onOpenChange={(next) => !deleting && setConfirmOpen(next)}>
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-md transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
            <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-2xl transition-all duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
              <div className="flex items-start justify-between gap-4 border-b border-border px-6 pt-6 pb-4">
                <div>
                  <Dialog.Title className="text-xl font-semibold tracking-tight">
                    Delete {selected.size} {selected.size === 1 ? "Photo" : "Photos"}?
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                    They're removed from the Gallery for good.
                  </Dialog.Description>
                </div>
                <Dialog.Close
                  aria-label="Close"
                  className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" />
                </Dialog.Close>
              </div>
              <div className="flex justify-end gap-2 px-6 py-4">
                <Dialog.Close className={GHOST_BUTTON}>Cancel</Dialog.Close>
                <button type="button" onClick={onDelete} disabled={deleting} className={DANGER_BUTTON}>
                  {deleting ? "Deleting…" : "Delete"}
                </button>
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </section>
  );
}
