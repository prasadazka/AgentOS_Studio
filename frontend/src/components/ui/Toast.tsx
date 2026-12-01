"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import s from "./ui.module.css";

export type ToastTone = "info" | "success" | "error";

export interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** Milliseconds before it goes; errors stay until dismissed. */
  duration?: number;
}

interface ToastItem extends ToastInput {
  id: number;
}

const ToastContext = createContext<(t: ToastInput) => void>(() => {});

/** Show a toast: `const toast = useToast(); toast({ title: "Saved" })`. */
export function useToast() {
  return useContext(ToastContext);
}

const ICON = { info: Info, success: CheckCircle2, error: AlertCircle };

/** One toast's look. Used by the provider, and shown in place on the design-system page. */
export function ToastView({
  title,
  description,
  tone = "info",
  onDismiss,
  inline,
}: ToastInput & { onDismiss?: () => void; inline?: boolean }) {
  const Icon = ICON[tone];
  return (
    <div
      className={`${s.toast} ${tone === "success" ? s.toastOk : tone === "error" ? s.toastNo : ""} ${inline ? s.toastStatic : ""}`}
      role={tone === "error" ? "alert" : undefined}
    >
      <Icon strokeWidth={1.5} aria-hidden="true" />
      <div className={s.toastText}>
        <p className={s.toastTitle}>{title}</p>
        {description && <p className={s.toastDesc}>{description}</p>}
      </div>
      {onDismiss && (
        <button type="button" className={s.toastClose} onClick={onDismiss} aria-label="Dismiss">
          <X strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}

/** Holds the toasts for the app. Toasts sit bottom right and are announced politely. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setItems((list) => list.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const show = useCallback(
    (t: ToastInput) => {
      const id = next.current++;
      setItems((list) => [...list.slice(-3), { ...t, id }]);
      const ms = t.duration ?? (t.tone === "error" ? 0 : 5000);
      if (ms > 0) timers.current.set(id, setTimeout(() => dismiss(id), ms));
    },
    [dismiss]
  );

  useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className={s.toasts} role="status" aria-live="polite">
        {items.map((t) => (
          <ToastView key={t.id} {...t} onDismiss={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
