"use client";

import Dialog from "./Dialog";

/**
 * A panel that slides in from the right. Kept with its original props so
 * existing screens keep working; it is now the Sydiqa Dialog in drawer form.
 */
export default function Drawer({
  title,
  subtitle,
  onClose,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Dialog kind="drawer" title={title} description={subtitle} onClose={onClose} footer={footer}>
      {children}
    </Dialog>
  );
}
