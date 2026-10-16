"use client";

import { useEffect, useState } from "react";

// "Resend code" link that counts down to `availableAt` (ms timestamp) before it can be pressed.
export function ResendCode({ availableAt, busy, onResend }: { availableAt: number; busy: boolean; onResend: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (now >= availableAt) return;
    const timer = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(timer);
  }, [now, availableAt]);

  const wait = Math.ceil((availableAt - now) / 1000);
  return wait > 0 ? (
    <span className="text-sm text-muted-foreground tabular-nums">Resend code in {wait}s</span>
  ) : (
    <button type="button" disabled={busy} onClick={onResend} className="text-sm font-semibold text-primary hover:underline disabled:opacity-60">
      Resend code
    </button>
  );
}
