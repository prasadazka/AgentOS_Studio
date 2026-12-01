"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bot,
  ChevronDown,
  Compass,
  FolderOpen,
  LayoutGrid,
  LogOut,
  Menu as MenuIcon,
  Search,
  Workflow,
  Wrench,
} from "lucide-react";
import { SydiqaLogo } from "@/components/brand/SydiqaMark";
import Menu from "@/components/ui/Menu";
import { OPEN_SEARCH_EVENT } from "@/components/layout/CommandPalette";
import { BRAND } from "@/lib/brand";
import { clearDemoSession, getDemoSession } from "@/lib/demo-auth";
import s from "./frame.module.css";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/projects", label: "Projects", icon: FolderOpen },
  { href: "/agents", label: "Agents", icon: Bot },
  { href: "/workflows", label: "Workflows", icon: Workflow },
  { href: "/tools", label: "Tools", icon: Wrench },
  { href: "/map", label: "Map", icon: Compass },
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

/** The app's top bar: the mark, the six sections, and the account menu. */
export default function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const account = useAccountLabel(pathname);

  function handleLogout() {
    clearDemoSession();
    router.push("/login");
  }

  if (isChromeless(pathname)) {
    return null;
  }

  const current = navItems.find((i) => isActive(pathname, i.href));

  return (
    <header className={s.bar}>
      <div className={s.inner}>
        <Link href="/dashboard" className={s.home} aria-label={`${BRAND.name}, go to the dashboard`}>
          <SydiqaLogo className="text-[17px]" />
        </Link>
        <span className={s.divider} aria-hidden="true" />

        <nav aria-label="Sections" className={s.nav}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={s.link}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
              >
                <Icon strokeWidth={1.5} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={s.end}>
          <button
            type="button"
            className={s.search}
            onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))}
            aria-keyshortcuts="Control+K"
          >
            <Search strokeWidth={1.5} aria-hidden="true" />
            <span className={s.searchText}>Search</span>
            <kbd className={s.kbd} aria-hidden="true">Ctrl K</kbd>
          </button>
          <div className={s.phoneOnly}>
            <Menu
              triggerClassName={`${s.trigger} ${s.menuTrigger}`}
              triggerLabel={`Sections${current ? `, now on ${current.label}` : ""}`}
              trigger={
                <>
                  <MenuIcon strokeWidth={1.5} aria-hidden="true" />
                  {current?.label ?? "Menu"}
                </>
              }
              items={navItems.map((item) => {
                const Icon = item.icon;
                return {
                  label: item.label,
                  href: item.href,
                  icon: <Icon strokeWidth={1.5} aria-hidden="true" />,
                };
              })}
            />
          </div>

          <Menu
            triggerClassName={s.trigger}
            trigger={
              <>
                <span className={s.avatar} aria-hidden="true">
                  {account.initials}
                </span>
                <span className="sr-only">Account: </span>
                <span className={s.name}>{account.name}</span>
                <ChevronDown strokeWidth={1.5} aria-hidden="true" />
              </>
            }
            header={
              <div className={s.who}>
                <span className={s.whoName}>{account.name}</span>
                <span className={s.whoMail}>{account.email || "Not signed in"}</span>
              </div>
            }
            items={[
              {
                label: "Sign out",
                icon: <LogOut strokeWidth={1.5} aria-hidden="true" />,
                onSelect: handleLogout,
              },
            ]}
          />
        </div>
      </div>
    </header>
  );
}
