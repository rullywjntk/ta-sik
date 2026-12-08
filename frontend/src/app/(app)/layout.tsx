"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../../lib/auth";
import Sidebar, { useMenu } from "../../components/Sidebar";
import ThemeToggle from "../../components/ThemeToggle";
import { useEffect, useState } from "react";
import { LogOutIcon, MenuIcon, SpinnerIcon } from "../../components/Icons";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const menu = useMenu();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-base text-muted">
        <div className="grid size-12 place-items-center rounded-2xl border border-line bg-surface text-brand shadow-lg dark:text-brand-hover">
          <SpinnerIcon className="size-6 animate-spin" />
        </div>
        <p className="text-sm font-medium">Loading session...</p>
      </div>
    );
  }

  const activeItem = menu.find((item) => path.startsWith(item.href));
  const pageTitle = activeItem?.label ?? "Employee Portal";
  const initial = user.username ? user.username.slice(0, 1).toUpperCase() : "U";

  return (
    <div className="relative min-h-dvh w-full bg-base">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-gradient-to-b from-brand/10 via-indigo-500/5 to-transparent"
      />

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="relative z-10 flex min-h-dvh flex-col md:pl-68">
        <header
          className="sticky top-0 z-20 border-b border-line/80 bg-base/80 backdrop-blur-xl"
          style={{
            paddingTop: "env(safe-area-inset-top)",
          }}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar menu"
                className="grid size-9 place-items-center rounded-xl border border-line/80 bg-surface/85 text-fg transition hover:border-brand/50 hover:bg-surface2 md:hidden"
              >
                <MenuIcon className="size-5" />
              </button>
              <div>
                <h2 className="text-sm font-bold tracking-tight text-fg sm:text-base">
                  {pageTitle}
                </h2>
                <p className="text-[11px] text-muted">
                  HRIS Ottimmo International
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <ThemeToggle />

              <div className="flex items-center gap-2 rounded-xl border border-line/80 bg-surface/85 px-2.5 py-1.5">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand/20 text-[11px] font-bold text-brand dark:text-brand-hover">
                  {initial}
                </span>
                <div className="hidden leading-tight sm:block">
                  <p className="text-xs font-semibold capitalize text-fg">
                    {user.username}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-muted">
                    {user.role}
                  </p>
                </div>
                <span className="rounded-md bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand dark:text-brand-hover sm:hidden">
                  {user.role}
                </span>
              </div>

              <button
                type="button"
                onClick={logout}
                aria-label="Logout"
                title="Sign out"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line/80 bg-surface/85 px-3 text-xs font-semibold text-muted transition hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
              >
                <LogOutIcon className="size-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
