"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  LayoutGrid,
  Target,
  Bot,
  Activity,
  SlidersHorizontal,
  Compass,
  Search,
  CircleHelp,
  Bell,
  Contrast,
  ChevronDown,
  LogOut,
} from "lucide-react";
import AgentOSMark from "@/components/brand/AgentOSMark";
import { clearDemoSession, getDemoSession } from "@/lib/demo-auth";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/projects", label: "Projects", icon: Target },
  { href: "/agents", label: "Agents", icon: Bot },
  { href: "/workflows", label: "Workflows", icon: Activity },
  { href: "/tools", label: "Tools", icon: SlidersHorizontal },
  { href: "/map", label: "Map View", icon: Compass },
];

// Full-bleed routes that own the whole viewport (no app chrome).
const CHROMELESS_ROUTES = ["/login", "/forgot-password"];

// Chat workspaces carry their own header and back-link, so the nav would be a
// second bar competing with it.
const CHROMELESS_PATTERNS = [
  /^\/projects\/[^/]+\/chat\/?$/,
  /^\/agents\/[^/]+\/chat\/?$/,
  // The workflow builder, but not /workflows/new.
  /^\/workflows\/(?!new\/?$)[^/]+\/?$/,
];

function isChromeless(pathname: string): boolean {
  return (
    CHROMELESS_ROUTES.some(
      (r) => pathname === r || pathname.startsWith(r + "/")
    ) || CHROMELESS_PATTERNS.some((re) => re.test(pathname))
  );
}

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + "/");
}

/**
 * Derives a display name and initials from the signed-in demo account.
 *
 * Re-reads on navigation: the nav stays mounted across routes, so signing in
 * from /login would otherwise leave a stale label until a full reload.
 */
function useAccountLabel(pathname: string) {
  const [label, setLabel] = useState({ name: "Account", initials: "AC", email: "" });

  useEffect(() => {
    const session = getDemoSession();
    if (!session) {
      setLabel({ name: "Account", initials: "AC", email: "" });
      return;
    }
    const local = session.email.split("@")[0] ?? "";
    const name = local.charAt(0).toUpperCase() + local.slice(1);
    setLabel({
      name,
      initials: local.slice(0, 2).toUpperCase(),
      email: session.email,
    });
  }, [pathname]);

  return label;
}

export default function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const account = useAccountLabel(pathname);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the account menu on an outside click.
  useEffect(() => {
    if (!menuOpen) return;
    function onDown(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  function handleLogout() {
    clearDemoSession();
    setMenuOpen(false);
    router.push("/login");
  }

  if (isChromeless(pathname)) {
    return null;
  }

  return (
    <header className="flex h-20 shrink-0 items-stretch border-b border-[#E8E8ED] bg-white">
      {/* Logo tile */}
      <Link
        href="/dashboard"
        className="flex h-20 w-20 shrink-0 items-center justify-center bg-primary-600 transition-colors hover:bg-primary-700"
        aria-label="Agent OS home"
      >
        <AgentOSMark tone="light" className="h-[45px] w-auto" />
      </Link>

      {/* Primary nav */}
      <nav className="flex min-w-0 flex-1 items-stretch overflow-x-auto pl-6">
        {navItems.map((item, i) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <div key={item.href} className="flex items-stretch">
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className="my-auto h-5 w-[1.5px] shrink-0 bg-[#E8E8ED]"
                />
              )}
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex shrink-0 items-center gap-2 px-5 text-[18px] leading-[23px] transition-colors",
                  active
                    ? "font-semibold text-primary-600"
                    : "font-normal text-gray-500 hover:text-primary-600"
                )}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={1.5} />
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-primary-600" />
                )}
              </Link>
            </div>
          );
        })}
      </nav>

      {/* Utilities */}
      <div className="flex shrink-0 items-center gap-2 pl-4 pr-8">
        <div className="relative hidden xl:block">
          <input
            type="search"
            placeholder="Search"
            aria-label="Search"
            className="h-10 w-[288px] rounded-lg border border-gray-200 bg-white pl-4 pr-10 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-500 focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
          />
          <Search
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
        </div>

        <IconButton label="Toggle contrast">
          <Contrast className="h-5 w-5" strokeWidth={1.8} />
        </IconButton>
        <IconButton label="Help">
          <CircleHelp className="h-5 w-5" strokeWidth={1.8} />
        </IconButton>
        <IconButton label="Notifications">
          <Bell className="h-5 w-5" strokeWidth={1.8} />
        </IconButton>

        <div ref={menuRef} className="relative ml-2">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-2.5 rounded-lg px-1 py-1 transition-colors hover:bg-gray-50"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-sm font-semibold text-primary-600">
              {account.initials}
            </span>
            <span className="hidden text-sm font-medium text-gray-900 2xl:inline">
              {account.name}
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-gray-700 transition-transform",
                menuOpen && "rotate-180"
              )}
              aria-hidden="true"
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-elevated"
            >
              <div className="border-b border-gray-100 px-4 py-2.5">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {account.name}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {account.email || "Not signed in"}
                </p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50"
              >
                <LogOut className="h-4 w-4 text-gray-500" />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function IconButton({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
    >
      {children}
    </button>
  );
}
