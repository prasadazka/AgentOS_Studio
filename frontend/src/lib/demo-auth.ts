/**
 * TEMPORARY demo auth.
 *
 * The backend has no auth and no concept of users or roles yet, so the login
 * screen validates against this single hardcoded account and keeps it in web
 * storage. When real sign-in lands, delete this file and its imports in
 * `app/login/page.tsx`, `components/layout/AuthGate.tsx` and
 * `components/layout/TopNav.tsx`.
 */

export interface DemoAccount {
  email: string;
  password: string;
}

export const DEMO_ACCOUNT: DemoAccount = {
  email: "admin@agentos.com",
  password: "admin123",
};

const SESSION_KEY = "agentos.demo-session";

export function isDemoAccount(email: string, password: string): boolean {
  return (
    email.trim().toLowerCase() === DEMO_ACCOUNT.email &&
    password === DEMO_ACCOUNT.password
  );
}

/**
 * `remember` picks the store: localStorage survives closing the browser,
 * sessionStorage lasts only for the tab. That is what the login screen's
 * "Remember me" checkbox controls.
 */
export function setDemoSession(remember = false): void {
  const payload = JSON.stringify({ email: DEMO_ACCOUNT.email });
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
