"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getDemoSession } from "@/lib/demo-auth";

/**
 * Sends unauthenticated visitors to /login.
 *
 * This is a client-side guard over the demo session — it stops the app opening
 * straight onto the dashboard, but it is not security: the pages and the API
 * are still reachable directly. Real enforcement belongs on the backend.
 */

/** Reachable without a session. */
const PUBLIC_ROUTES = ["/login", "/forgot-password"];

function isPublic(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(r + "/")
  );
}

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  // null = not checked yet; web storage is only readable after mount, so the
  // first paint must not assume either answer.
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    if (isPublic(pathname)) {
      setAllowed(true);
      return;
    }
    if (getDemoSession()) {
      setAllowed(true);
      return;
    }
    setAllowed(false);
    router.replace("/login");
  }, [pathname, router]);

  if (allowed !== true) {
    // Blank while checking or redirecting, so the dashboard never flashes.
    return <div className="h-screen bg-paper" aria-hidden="true" />;
  }

  return <>{children}</>;
}
