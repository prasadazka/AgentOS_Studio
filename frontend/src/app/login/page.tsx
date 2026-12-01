"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ChevronDown, Eye, EyeOff } from "lucide-react";
import { SydiqaLogo } from "@/components/brand/SydiqaMark";
import Button from "@/components/ui/Button";
import { Checkbox, Field, Input } from "@/components/ui/Field";
import { Eyebrow } from "@/components/ui/Display";
import { BRAND } from "@/lib/brand";
import { DEMO_ACCOUNT, isDemoAccount, setDemoSession } from "@/lib/demo-auth";
import s from "./login.module.css";

const COLS = [0.08, 0.5, 0.92];
const ROWS_PX = ["72px", "calc(100% - 72px)"];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Credentials stay collapsed so they are not on show by default.
  const [demoOpen, setDemoOpen] = useState(false);

  // Demo auth: validated against the single account in lib/demo-auth.
  // Replace with the real sign-in call once the auth endpoints land.
  function signIn() {
    setDemoSession(remember);
    router.replace("/dashboard");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isDemoAccount(email, password)) {
      setError(
        "That email and password don't match the demo account. Check them and try again, or use Demo login below."
      );
      return;
    }
    setError(null);
    signIn();
  }

  function handleUseDemoAccount() {
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    setError(null);
    signIn();
  }

  return (
    <div className={s.page}>
      <div className={s.rules} aria-hidden="true">
        {COLS.map((x) => (
          <i key={x} className={`${s.v} ${x === 0.5 ? s.mid : ""}`} style={{ left: `${x * 100}%` }} />
        ))}
        {ROWS_PX.map((y) => (
          <i key={y} className={s.h} style={{ top: y }} />
        ))}
        {COLS.flatMap((x) =>
          ROWS_PX.map((y) => (
            <b key={`${x}-${y}`} className={x === 0.5 ? s.mid : undefined} style={{ left: `${x * 100}%`, top: y }}>
              +
            </b>
          ))
        )}
      </div>

      <header className={s.top}>
        <Link href="/" className={s.home} aria-label={`${BRAND.name} home`}>
          <SydiqaLogo className="text-[18px]" />
        </Link>
        <Link href="/" className={s.back}>
          <ArrowLeft strokeWidth={1.5} aria-hidden="true" />
          Back to website
        </Link>
      </header>

      <main className={s.main}>
        <section className={s.pitch} aria-hidden="true">
          <Eyebrow>{BRAND.name}</Eyebrow>
          <p className={s.line}>
            AI Agents for Enterprise
            <br />
            Business Acceleration
          </p>
        </section>

        <section className={s.panel} aria-labelledby="signin-title">
          <Eyebrow>Sign in</Eyebrow>
          <h1 id="signin-title" className={s.title}>
            Sign in to {BRAND.name}
          </h1>
          <p className={s.sub}>Enter your email and password.</p>

          <form onSubmit={handleSubmit} className={s.form} noValidate>
            <Field label="Email">
              <Input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="you@company.com"
                aria-invalid={error ? true : undefined}
              />
            </Field>

            <Field label="Password">
              <Input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                aria-invalid={error ? true : undefined}
                end={
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    icon={showPassword ? <EyeOff strokeWidth={1.5} /> : <Eye strokeWidth={1.5} />}
                  />
                }
              />
            </Field>

            <Checkbox
              label="Remember me on this device"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />

            {error && (
              <p role="alert" className={s.alert}>
                <AlertCircle strokeWidth={1.5} aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <Button type="submit" size="lg" block>
              Sign in
            </Button>
          </form>

          {/* Demo login: remove together with lib/demo-auth once real auth lands. */}
          <div className={s.demo}>
            <button
              type="button"
              className={s.demoToggle}
              onClick={() => setDemoOpen((v) => !v)}
              aria-expanded={demoOpen}
              aria-controls="demo-login"
            >
              Demo login
              <ChevronDown strokeWidth={1.5} aria-hidden="true" />
            </button>
            {demoOpen && (
              <div id="demo-login" className={s.demoBody}>
                <button type="button" className={s.demoFill} onClick={handleUseDemoAccount}>
                  <span>{DEMO_ACCOUNT.email}</span>
                  <code>{DEMO_ACCOUNT.password}</code>
                </button>
                <p className={s.demoNote}>Fills in the form and signs you in.</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className={s.foot}>
        <span>© 2026 {BRAND.name}</span>
        <span>{BRAND.domain}</span>
      </footer>
    </div>
  );
}
