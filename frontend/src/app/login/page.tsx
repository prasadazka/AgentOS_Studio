"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Check, ChevronDown } from "lucide-react";
import AgentOSMark from "@/components/brand/AgentOSMark";
import BrandPanelBackdrop from "@/components/brand/BrandPanelBackdrop";
import { DEMO_ACCOUNT, isDemoAccount, setDemoSession } from "@/lib/demo-auth";
import { cn } from "@/lib/utils";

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
      setError("Those credentials don't match the demo account.");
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
    <div className="flex min-h-screen w-full bg-white">
      {/* ---------------- Visual panel ---------------- */}
      <aside className="relative hidden shrink-0 flex-col justify-between overflow-hidden px-10 py-14 lg:flex lg:w-[40%] lg:max-w-[760px] xl:px-[72px] xl:py-[120px]">
        <BrandPanelBackdrop className="absolute inset-0 h-full w-full" />

        <AgentOSMark
          tone="light"
          className="relative z-10 h-[44px] w-auto self-start xl:h-[56px]"
        />

        <div className="relative z-10 flex flex-col gap-6 xl:gap-8">
          <p className="text-sm font-semibold uppercase leading-[23px] tracking-[1.2px] text-primary-100 xl:text-[18px]">
            Begin your automation journey
          </p>
          <h2 className="text-[34px] font-bold leading-[1.29] text-white xl:text-[48px] xl:leading-[62px]">
            Unlock your personalized dashboard for seamless AI-driven workflows
            and enhanced productivity
          </h2>
          <p className="text-[17px] font-normal leading-[1.64] text-primary-100 xl:text-[22px] xl:leading-9">
            Streamline your tasks, tailor integrations, and create efficient
            automation processes.
          </p>
        </div>
      </aside>

      {/* ---------------- Form panel ---------------- */}
      <section className="flex flex-1 flex-col items-center overflow-y-auto px-6 py-14 sm:px-12 xl:px-[120px] xl:py-[112px]">
        <div className="flex w-full max-w-[920px] flex-col gap-10">
          {/* Header */}
          <header className="flex flex-col gap-6 xl:gap-8">
            <div className="flex items-center gap-3">
              <AgentOSMark tone="brand" className="h-[34px] w-auto xl:h-[41px]" />
              <span className="font-display text-[36px] font-medium leading-none tracking-[-0.02em] text-primary-500 xl:text-[52px]">
                Agent OS
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="text-[34px] font-semibold leading-[1.15] text-gray-900 xl:text-[52px] xl:leading-[60px]">
                Welcome back
              </h1>
              <p className="text-base font-normal leading-8 text-gray-700 xl:text-[20px]">
                Access your tasks, notes, and workflows anytime, anywhere.
              </p>
            </div>
          </header>

          {/* Fields */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-10">
            <div className="flex flex-col gap-7 xl:gap-9">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="email"
                  className="text-base font-semibold leading-5 text-gray-700"
                >
                  Your email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  placeholder="you@agentos.com"
                  className="h-12 w-full rounded-lg border border-gray-200 bg-white px-[26px] text-[18px] leading-[25px] text-gray-900 outline-none transition-colors placeholder:text-gray-500 focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10 xl:text-[20px]"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="password"
                  className="text-base font-semibold leading-5 text-gray-700"
                >
                  Password
                </label>
                <div className="flex h-12 w-full items-center rounded-lg border border-gray-200 bg-white px-4 transition-colors focus-within:border-primary-600 focus-within:ring-4 focus-within:ring-primary-600/10">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    placeholder="••••••••••••"
                    className="h-full flex-1 bg-transparent px-2.5 text-[18px] leading-[25px] text-gray-900 outline-none placeholder:text-gray-500 xl:text-[20px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="flex h-full items-center text-gray-700 transition-colors hover:text-gray-900"
                  >
                    {showPassword ? (
                      <EyeOff className="h-[18px] w-[18px]" strokeWidth={2} />
                    ) : (
                      <Eye className="h-[18px] w-[18px]" strokeWidth={2} />
                    )}
                  </button>
                </div>
              </div>

              {/* Options */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setRemember((v) => !v)}
                  className="flex items-center gap-3"
                >
                  <span
                    className={cn(
                      "flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md border transition-colors",
                      remember
                        ? "border-primary-600 bg-primary-50"
                        : "border-gray-200 bg-white"
                    )}
                  >
                    {remember && (
                      <Check
                        className="h-3.5 w-3.5 text-primary-600"
                        strokeWidth={2.5}
                      />
                    )}
                  </span>
                  <span className="text-base font-normal leading-5 text-gray-700">
                    Remember me
                  </span>
                </button>

                <Link
                  href="/forgot-password"
                  className="text-base font-semibold leading-5 text-primary-600 hover:text-primary-700"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-6">
              {error && (
                <p
                  role="alert"
                  className="text-[15px] font-medium leading-5 text-danger"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="flex h-14 w-full items-center justify-center rounded-lg bg-primary-600 text-[17px] font-semibold leading-[23px] text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-4 focus:ring-primary-600/20 xl:h-16 xl:text-[18px]"
              >
                Sign In
              </button>

              {/* Demo login — remove together with lib/demo-auth once real auth lands. */}
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                <button
                  type="button"
                  onClick={() => setDemoOpen((v) => !v)}
                  aria-expanded={demoOpen}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-100 xl:px-5"
                >
                  <span className="text-xs font-semibold uppercase tracking-[1.2px] text-gray-500">
                    Demo login
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-gray-500 transition-transform",
                      demoOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                {demoOpen && (
                  <div className="border-t border-gray-200 p-3 xl:p-4">
                    <button
                      type="button"
                      onClick={handleUseDemoAccount}
                      className="group flex w-full items-center justify-between gap-4 rounded-md border border-gray-200 bg-white px-3 py-2.5 text-left transition-colors hover:border-primary-600 hover:bg-primary-50 focus:outline-none focus:ring-4 focus:ring-primary-600/10"
                    >
                      <span className="truncate text-sm leading-5 text-gray-900">
                        {DEMO_ACCOUNT.email}
                      </span>
                      <span className="shrink-0 font-mono text-sm text-gray-500 transition-colors group-hover:text-primary-600">
                        {DEMO_ACCOUNT.password}
                      </span>
                    </button>
                    <p className="mt-2 text-xs leading-4 text-gray-500">
                      Click to fill the form and sign in.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
