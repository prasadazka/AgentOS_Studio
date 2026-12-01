"use client";

import Dialog from "./Dialog";

/**
 * A centred dialog with a title and optional footer actions. Kept with its
 * original props so existing screens keep working; it is now the Sydiqa Dialog.
 */
export default function Modal({
  title,
  onClose,
  footer,
  children,
}: {
  title: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Dialog title={title} onClose={onClose} footer={footer} size="lg">
      {children}
    </Dialog>
  );
}
