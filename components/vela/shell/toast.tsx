"use client";

import { useEffect } from "react";
import Button from "@/components/_ui/button";
import { dismissToast, undo, useVela } from "@/stores/vela-store";

export default function ToastRegion() {
  const toast = useVela((state) => state.toast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => dismissToast(toast.id), 8000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        event.key.toLowerCase() === "z" &&
        (event.metaKey || event.ctrlKey) &&
        !event.shiftKey &&
        !target.closest("input, textarea")
      ) {
        event.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4"
    >
      {toast && (
        <div
          key={toast.id}
          data-toast
          className="animate-in fade-in-0 slide-in-from-bottom-2 border-line-strong bg-popover text-popover-foreground shadow-overlay pointer-events-auto flex min-h-11 items-center gap-3 rounded-full border py-1.5 pr-1.5 pl-5 text-[14px] duration-200"
        >
          <span>{toast.text}</span>
          {toast.undo ? (
            <Button variant="muted" onClick={undo}>
              Undo
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => dismissToast(toast.id)}>
              Close
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
