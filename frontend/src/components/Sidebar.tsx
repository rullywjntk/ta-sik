"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { ComponentType, SVGProps } from "react";
import { useAuth } from "@/lib/auth";
import type { Role } from "@/lib/types";
import { BrandIcon, CloseIcon, DashboardIcon } from "./Icons";

export interface MenuItem {
  href: string;
  label: string;
  description: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  roles: Role[];
}

const ITEMS: MenuItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    description: "Overview & structure",
    icon: DashboardIcon,
    roles: ["admin", "manager", "employee"],
  },
  {
    href: "/employee",
    label: "Employee",
    description: "Manage employee data",
    icon: BrandIcon,
    roles: ["admin"],
  },
];

export function useMenu() {
  const { user } = useAuth();
  return ITEMS.filter((item) => user && item.roles.includes(user.role));
}

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const path = usePathname();
  const menu = useMenu();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const content = (
    <div className="flex h-full flex-col bg-surface/95 px-4 py-5 backdrop-blur-xl">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 px-1">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-brand/30 bg-brand/15 text-brand dark:text-brand-hover">
              <BrandIcon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-fg">
                HRIS Ottimmo
              </p>
              <p className="text-[11px] text-muted">
                Human Resource System
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="grid size-9 place-items-center rounded-xl border border-line/80 text-muted transition hover:bg-surface2 hover:text-fg md:hidden"
          >
            <CloseIcon className="size-4.5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Main Menu
          </p>
          <nav aria-label="Sidebar navigation" className="space-y-1.5">
            {menu.map((m) => {
              const on = path.startsWith(m.href);
              const Icon = m.icon;
              return (
                <Link
                  key={m.href}
                  href={m.href}
                  onClick={onClose}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    on
                      ? "bg-brand/15 font-semibold text-brand dark:text-brand-hover"
                      : "text-muted hover:bg-surface2/80 hover:text-fg"
                  }`}
                >
                  {on && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-brand"
                    />
                  )}
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-lg transition ${
                      on
                        ? "bg-brand/15 text-brand dark:text-brand-hover"
                        : "bg-surface2/80 text-muted group-hover:text-fg"
                    }`}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate">{m.label}</span>
                    <span className="block truncate text-[11px] font-normal text-muted">
                      {m.description}
                    </span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        aria-label="Desktop sidebar"
        className="fixed inset-y-0 left-0 z-30 hidden w-68 border-r border-line/80 md:block"
      >
        {content}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            aria-hidden="true"
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <aside
            aria-label="Mobile sidebar"
            className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-line/80 shadow-2xl"
          >
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
