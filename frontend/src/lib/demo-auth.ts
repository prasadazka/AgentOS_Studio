/**
 * TEMPORARY demo auth.
 *
 * The backend has no auth and no concept of users or roles yet, so the login
 * screen validates against this single hardcoded account and keeps it in
 * sessionStorage. Nothing else in the app reads it — when real sign-in lands,
 * delete this file and its import in `app/login/page.tsx`.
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

export function setDemoSession(): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ email: DEMO_ACCOUNT.email }));
  } catch {
    // Private mode / blocked storage — sign-in still proceeds.
  }
}

export function getDemoSession(): { email: string } | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDemoSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // no-op
  }
}
