"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "../../lib/auth";
import { FormEvent, useEffect, useState } from "react";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BrandIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  SpinnerIcon,
  UserIcon,
} from "@/components/Icons";
import ThemeToggle from "@/components/ThemeToggle";

export default function LoginPage() {
  const { user, ready, login } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      await login(username.trim(), password);
      router.replace("/dashboard");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-base px-4 py-4 sm:px-6 sm:py-6">
      {/* Theme switcher */}
      <div className="fixed right-4 top-4 z-20 sm:right-6 sm:top-5">
        <ThemeToggle />
      </div>

      {/* Ambient background glow & subtle grid */}
      <div
        aria-hidden="true"
        className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-brand/15 blur-3xl dark:bg-brand/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -right-32 size-96 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[420px] flex-col items-center gap-4">
        {/* Brand Header above form */}
        <section className="flex flex-col items-center space-y-2.5 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-line/80 bg-surface/85 px-3 py-1 text-[11px] font-medium text-muted backdrop-blur">
            <span className="size-2 rounded-full bg-ok shadow-[0_0_8px_var(--color-ok)]" />
            Unified HR Portal • Ottimmo International
          </div>

          <h1 className="text-2xl font-bold leading-snug tracking-tight text-fg sm:text-[1.75rem]">
            Human Resource{" "}
            <span className="bg-gradient-to-r from-brand to-indigo-500 bg-clip-text text-transparent dark:from-brand-hover dark:to-indigo-300">
              Information System
            </span>
          </h1>
        </section>

        {/* Login card */}
        <section className="w-full">
          <div className="card relative overflow-hidden border-line/90 p-5 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/60 to-transparent"
            />

            <div className="mb-4 flex items-center gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-brand/30 bg-brand/15 text-brand dark:text-brand-hover">
                <BrandIcon className="size-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-fg">
                  Sign In
                </h2>
                <p className="text-xs text-muted">
                  Enter your credentials to continue
                </p>
              </div>
            </div>

            <form onSubmit={submit} className="space-y-3.5">
              <div>
                <label className="label mb-1 text-xs" htmlFor="username">
                  Username
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted">
                    <UserIcon className="size-4" />
                  </span>
                  <input
                    id="username"
                    className="input h-11 pl-10"
                    placeholder="Enter username"
                    autoComplete="username"
                    autoCapitalize="none"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label mb-1 text-xs" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted">
                    <LockIcon className="size-4" />
                  </span>
                  <input
                    id="password"
                    className="input h-11 pl-10 pr-11"
                    placeholder="Enter password"
                    autoComplete="current-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute inset-y-0 right-1.5 my-1 flex w-9 items-center justify-center rounded-lg text-muted transition hover:bg-surface hover:text-fg"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="size-4" />
                    ) : (
                      <EyeIcon className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
                >
                  <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button className="btn-primary mt-1 h-11 w-full text-sm" disabled={busy}>
                {busy ? (
                  <>
                    <SpinnerIcon className="size-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRightIcon className="size-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 border-t border-line/70 pt-3 text-center text-[11px] text-muted">
              HRIS Ottimmo International • Internal Employee Access
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
