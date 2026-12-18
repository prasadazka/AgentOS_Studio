/**
 * TEMPORARY demo auth.
 *
 * The backend has no auth and no concept of users or roles yet, so the login
 * screen validates against these hardcoded accounts and keeps the signed-in
 * email in web storage. When real sign-in lands, delete this file and its imports in
 * `app/login/page.tsx`, `components/layout/AuthGate.tsx` and
 * `components/layout/TopNav.tsx`.
 */

export interface DemoAccount {
  email: string;
  password: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { email: "admin@agentos.com", password: "admin123" },
  // Shared with outside testers.
  { email: "demo@sydiqa.com", password: "SydiqaDemo2026" },
];

const SESSION_KEY = "agentos.demo-session";

/** Returns the matching account's email, or null if none matches. */
export function findDemoAccount(email: string, password: string): string | null {
  const normalized = email.trim().toLowerCase();
  const match = DEMO_ACCOUNTS.find(
    (a) => a.email === normalized && a.password === password
  );
  return match ? match.email : null;
}

/**
 * `remember` picks the store: localStorage survives closing the browser,
 * sessionStorage lasts only for the tab. That is what the login screen's
 * "Remember me" checkbox controls.
 */
export function setDemoSession(email: string, remember = false): void {
  const payload = JSON.stringify({ email });
  try {
    if (remember) {
      localStorage.setItem(SESSION_KEY, payload);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, payload);
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Private mode / blocked storage — sign-in still proceeds for this page.
  }
}

export function getDemoSession(): { email: string } | null {
  try {
    const raw =
      localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDemoSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // no-op
  }
}
