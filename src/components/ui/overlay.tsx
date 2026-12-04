"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { useHydrated } from "@/lib/stores";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

function useOverlayBehaviour(open: boolean, onClose: () => void, panel: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus], input, button, a")?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose, panel]);
}

/** Side drawer (cart, filters, mobile navigation). `side` follows reading direction. */
export function Drawer({ open, onClose, title, side = "end", children, className, footer }: { open: boolean; onClose: () => void; title: ReactNode; side?: "start" | "end"; children: ReactNode; className?: string; footer?: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useOverlayBehaviour(open, onClose, panel);
  const mounted = useHydrated();
  if (!mounted) return null;
  const rtl = document.documentElement.dir === "rtl";
  const fromRight = (side === "end") !== rtl;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]" dir={rtl ? "rtl" : "ltr"}>
          <motion.div className="absolute inset-0 bg-forest-950/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : undefined}
            className={cn("absolute inset-y-0 flex w-full max-w-[440px] flex-col bg-ivory shadow-[var(--shadow-lift)]", fromRight ? "right-0" : "left-0", className)}
            initial={{ x: fromRight ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: fromRight ? "100%" : "-100%" }}
            transition={{ type: "tween", ease: [0.16, 1, 0.3, 1], duration: 0.55 }}
          >
            <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-line px-6">
              <h2 className="text-[0.95rem] font-semibold tracking-tight text-forest">{title}</h2>
              <button type="button" onClick={onClose} className="-me-2 grid h-10 w-10 place-items-center rounded-full text-forest hover:bg-forest/5" aria-label="Fermer / إغلاق">
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
            {footer && <div className="shrink-0 border-t border-line bg-ivory px-6 py-5">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Modal({ open, onClose, label, children, className }: { open: boolean; onClose: () => void; label: string; children: ReactNode; className?: string }) {
  const panel = useRef<HTMLDivElement>(null);
  useOverlayBehaviour(open, onClose, panel);
  const mounted = useHydrated();
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85] grid place-items-center p-3 sm:p-8" dir={document.documentElement.dir}>
          <motion.div className="absolute inset-0 bg-forest-950/55 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className={cn("relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto bg-ivory shadow-[var(--shadow-lift)]", className)}
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.99 }}
            transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.5 }}
          >
            <button type="button" onClick={onClose} className="absolute end-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-ivory/90 text-forest hover:bg-white" aria-label="Fermer / إغلاق">
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
