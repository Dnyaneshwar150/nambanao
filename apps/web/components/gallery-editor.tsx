"use client";

import { Dialog } from "@base-ui/react/dialog";
import { GALLERY_MAX_PHOTOS, PHOTO_CONTENT_TYPES, photoFileProblem, type Photo } from "@repo/shared";
import { Check, LoaderCircle, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deletePhotos, uploadPhoto } from "@/lib/api-client";
import { DANGER_BUTTON, GHOST_BUTTON, PRIMARY_BUTTON } from "@/lib/form-styles";

const ACCEPT = Object.keys(PHOTO_CONTENT_TYPES).join(",");

// The Photos section of the My Businesses edit page: the Business's Gallery as a grid, oldest
// first. "Add photo" uploads one picked file at a time (checked against the shared limits first);
// select mode ticks several Photos and deletes them after a confirmation. A 401 sends the Owner
// to log in again.
export function GalleryEditor({ businessId, initialPhotos }: { businessId: number; initialPhotos: Photo[] }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState(initialPhotos);
  const [uploading, setUploading] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string>();

  const full = photos.length >= GALLERY_MAX_PHOTOS;

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(undefined);
    const problem = photoFileProblem(file);
    if (problem) return setError(problem);

    setUploading(true);
    const result = await uploadPhoto(businessId, file);
    setUploading(false);
    if (result.ok) return setPhotos((current) => [...current, result.data]);
    if (result.status === 401) return router.push("/?login=1");
    setError(result.message);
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
    setError(undefined);
    setDeleting(true);
    const ids = [...selected];
    const result = await deletePhotos(businessId, ids);
    setDeleting(false);
    setConfirmOpen(false);
    if (result.ok) {
      setPhotos((current) => current.filter((photo) => !selected.has(photo.id)));
      return stopSelecting();
    }
    if (result.status === 401) return router.push("/?login=1");
    setError(result.message);
  }

  return (
    <section className="mt-6 rounded-2xl border border-border bg-card px-5 py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Photos</h2>
          <p className="text-xs text-muted-foreground tabular-nums">
            {photos.length} / {GALLERY_MAX_PHOTOS}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selecting ? (
            <>
              <span className="text-sm text-muted-foreground">{selected.size} selected</span>
              <button type="button" onClick={stopSelecting} className={GHOST_BUTTON}>
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                disabled={selected.size === 0}
                className={DANGER_BUTTON}
              >
                Delete
              </button>
            </>
          ) : (
            <>
              {photos.length > 0 && (
                <button type="button" onClick={() => setSelecting(true)} disabled={uploading} className={GHOST_BUTTON}>
                  Select
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={uploading || full}
                className={`${PRIMARY_BUTTON} inline-flex items-center gap-1.5`}
              >
                {uploading ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}
                {uploading ? "Uploading…" : "Add photo"}
              </button>
              <input ref={fileInput} type="file" accept={ACCEPT} onChange={onPick} className="hidden" />
            </>
          )}
        </div>
      </div>

      {full && !selecting && (
        <p className="mt-3 text-xs text-muted-foreground">
          This Gallery holds the most Photos it can ({GALLERY_MAX_PHOTOS}). Delete one to add another.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {photos.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No Photos yet. Add one to show what your Business looks like.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo, index) => {
            const isSelected = selected.has(photo.id);
            return (
              <li key={photo.id} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                {/* Plain <img>: Photos come from the CDN as they are, without next/image remote config. */}
                <img src={photo.url} alt={`Photo ${index + 1}`} loading="lazy" className="size-full object-cover" />
                {selecting && (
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
                )}
              </li>
            );
          })}
        </ul>
      )}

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
              <button
                type="button"
                onClick={onDelete}
                disabled={deleting}
                className={DANGER_BUTTON}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
