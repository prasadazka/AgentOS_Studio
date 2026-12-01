"use client";

import { AlertTriangle } from "lucide-react";
import Button from "./Button";
import Dialog from "./Dialog";
import s from "./ui.module.css";

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning";
  onConfirm: () => void;
  onCancel: () => void;
  /** Render in place, for the design-system page. */
  preview?: boolean;
}

/**
 * Asks before a destructive or risky action. Focus starts on Cancel, so a
 * stray Enter never deletes anything. Props are unchanged from the original.
 */
export default function ConfirmDialog({
  open,
  title = "Confirm",
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  variant = "danger",
  onConfirm,
  onCancel,
  preview,
}: ConfirmDialogProps) {
  const danger = variant === "danger";
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      preview={preview}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} data-autofocus="">
            {cancelLabel}
          </Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className={s.confirmBody}>
        <span className={`${s.confirmIcon} ${danger ? s.iconDanger : s.iconWarn}`} aria-hidden="true">
          <AlertTriangle strokeWidth={1.5} />
        </span>
        <p>{message}</p>
      </div>
    </Dialog>
  );
}
