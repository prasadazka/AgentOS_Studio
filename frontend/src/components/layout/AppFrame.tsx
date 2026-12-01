"use client";

import { usePathname } from "next/navigation";
import TopNav from "@/components/layout/TopNav";
import AuthGate from "@/components/layout/AuthGate";
import { ToastProvider } from "@/components/ui/Toast";
import CommandPalette from "@/components/layout/CommandPalette";

/**
 * Public marketing pages. They render on their own: no login gate, no app
 * nav, and they scroll the window rather than the app's inner panel.
 */
const SITE_ROUTES = ["/"];

export default function AppFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (SITE_ROUTES.includes(pathname)) {
    return <>{children}</>;
  }

  return (
    <AuthGate>
      <ToastProvider>
        <div className="flex h-screen flex-col overflow-hidden bg-paper">
          <TopNav />
          <main className="flex-1 overflow-auto">{children}</main>
        </div>
        <CommandPalette />
      </ToastProvider>
    </AuthGate>
  );
}
