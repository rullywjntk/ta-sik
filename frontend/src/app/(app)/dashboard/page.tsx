"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import type { Employee, Ref } from "@/lib/types";
import {
  ArrowRightIcon,
  BrandIcon,
  BriefcaseIcon,
  BuildingIcon,
  CalendarClockIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

interface DashboardData {
  employees: Employee[];
  departments: Ref[];
  positions: Ref[];
  loading: boolean;
}

const DEPT_BAR_COLORS = [
  "bg-brand",
  "bg-sky-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-violet-500",
];

function getGreeting(hour: number): string {
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

const ROLE_LABEL: Record<string, string> = {
  admin: "Administrator",
  manager: "Manager",
  employee: "Employee",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");

  const [now] = useState(() => {
    const current = new Date();
    return {
      greeting: getGreeting(current.getHours()),
      dateLabel: new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(current),
    };
  });

  const [data, setData] = useState<DashboardData>({
    employees: [],
    departments: [],
    positions: [],
    loading: true,
  });

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function loadSummary() {
      try {
        const [departments, positions, employees] = await Promise.all([
          api<Ref[]>("/organization/departments").catch(() => []),
          api<Ref[]>("/organization/positions").catch(() => []),
          user?.role === "admin"
            ? api<Employee[]>("/employees").catch(() => [])
            : Promise.resolve([]),
        ]);

        if (!active) return;

        setData({
          employees,
          departments,
          positions,
          loading: false,
        });
      } catch {
        if (active) {
          setData((prev) => ({ ...prev, loading: false }));
        }
      }
    }

    loadSummary();
    return () => {
      active = false;
    };
  }, [user]);

  const isAdmin = user?.role === "admin";
  const totalEmployees = data.employees.length;
  const activeEmployees = useMemo(
    () => data.employees.filter((emp) => emp.isActive).length,
    [data.employees],
  );
  const inactiveEmployees = totalEmployees - activeEmployees;
  const activeRate =
    totalEmployees > 0
      ? Math.round((activeEmployees / totalEmployees) * 100)
      : 0;

  const departmentDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    for (const dept of data.departments) {
      counts.set(dept.name, 0);
    }
    for (const emp of data.employees) {
      const name = emp.department?.name ?? "Unassigned";
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }

    const total = data.employees.length;
    return Array.from(counts.entries())
      .map(([name, count], idx) => ({
        name,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
        color: DEPT_BAR_COLORS[idx % DEPT_BAR_COLORS.length],
      }))
      .sort((a, b) => b.count - a.count);
  }, [data.departments, data.employees]);

  const departmentFilters = useMemo(() => {
    return ["All", ...data.departments.map((d) => d.name)];
  }, [data.departments]);

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.employees.filter((emp) => {
      const deptName = emp.department?.name ?? "";
      const matchesDept =
        selectedDept === "All" || deptName === selectedDept;
      const matchesQuery =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.nik.toLowerCase().includes(q) ||
        (emp.position?.name ?? "").toLowerCase().includes(q) ||
        (emp.email ?? "").toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [data.employees, search, selectedDept]);

  return (
    <div className="space-y-6">
      {/* Top Welcome & Quick Actions Bar */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-brand dark:text-brand-hover">
            {now.greeting} • {now.dateLabel}
          </p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-fg capitalize">
            Hello, {user?.username}
          </h1>
          <p className="mt-0.5 text-xs text-muted">
            Monitor Ottimmo International employees, departments, and positions (
            {user?.role ? ROLE_LABEL[user.role] ?? user.role : "-"})
          </p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2.5">
            <Link
              href="/employee"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-brand to-indigo-500 px-4 text-xs font-semibold text-white shadow-sm shadow-brand/25 transition hover:brightness-110"
            >
              <span>Manage Employees</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
        )}
      </section>

      {/* 4-Column KPI Grid */}
      <section
        aria-label="KPI summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* KPI 1 */}
        <div className="rounded-2xl border border-line/85 bg-surface p-5 shadow-sm transition hover:border-brand/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">
              {isAdmin ? "Total Employees" : "Access Role"}
            </span>
            <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand dark:bg-brand/15 dark:text-brand-hover">
              {isAdmin ? "Registered" : user?.role}
            </span>
          </div>
          {data.loading && isAdmin ? (
            <div className="mt-3 h-8 w-16 animate-pulse rounded-lg bg-surface2" />
          ) : (
            <p className="mt-3 text-2xl font-bold tracking-tight text-fg capitalize">
              {isAdmin
                ? totalEmployees
                : user?.role
                  ? ROLE_LABEL[user.role] ?? user.role
                  : "-"}
            </p>
          )}
          <p className="mt-1 text-xs text-muted">
            {isAdmin
              ? `${activeEmployees} active · ${inactiveEmployees} inactive`
              : "Employee portal permissions"}
          </p>
        </div>

        {/* KPI 2 */}
        <div className="rounded-2xl border border-line/85 bg-surface p-5 shadow-sm transition hover:border-brand/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">
              {isAdmin ? "Active Employees" : "Session Status"}
            </span>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {isAdmin ? `${activeRate}%` : "Active"}
            </span>
          </div>
          {data.loading && isAdmin ? (
            <div className="mt-3 h-8 w-16 animate-pulse rounded-lg bg-surface2" />
          ) : (
            <p className="mt-3 text-2xl font-bold tracking-tight text-fg">
              {isAdmin ? activeEmployees : "Verified"}
            </p>
          )}
          <p className="mt-1 text-xs text-muted">
            {isAdmin
              ? "Current active workforce rate"
              : "Active JWT authentication"}
          </p>
        </div>

        {/* KPI 3 */}
        <div className="rounded-2xl border border-line/85 bg-surface p-5 shadow-sm transition hover:border-brand/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Departments</span>
            <span className="grid size-7 place-items-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
              <BuildingIcon className="size-3.5" />
            </span>
          </div>
          {data.loading ? (
            <div className="mt-3 h-8 w-14 animate-pulse rounded-lg bg-surface2" />
          ) : (
            <p className="mt-3 text-2xl font-bold tracking-tight text-fg">
              {data.departments.length}
            </p>
          )}
          <p className="mt-1 text-xs text-muted">
            Business units in the organization
          </p>
        </div>

        {/* KPI 4 */}
        <div className="rounded-2xl border border-line/85 bg-surface p-5 shadow-sm transition hover:border-brand/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Positions</span>
            <span className="grid size-7 place-items-center rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300">
              <BriefcaseIcon className="size-3.5" />
            </span>
          </div>
          {data.loading ? (
            <div className="mt-3 h-8 w-14 animate-pulse rounded-lg bg-surface2" />
          ) : (
            <p className="mt-3 text-2xl font-bold tracking-tight text-fg">
              {data.positions.length}
            </p>
          )}
          <p className="mt-1 text-xs text-muted">
            Roles registered across units
          </p>
        </div>
      </section>

      {/* Department Distribution + Quick Info / Roadmap */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-line/85 bg-surface p-6 shadow-sm lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-fg">
                {isAdmin
                  ? "Employee Distribution by Department"
                  : "Organization Departments"}
              </h2>
              <p className="text-xs text-muted">
                {isAdmin
                  ? "Headcount breakdown across registered departments"
                  : "Business units registered in the system"}
              </p>
            </div>
            <span className="text-xs font-medium text-muted">
              {isAdmin
                ? `${totalEmployees} Staff`
                : `${data.departments.length} Units`}
            </span>
          </div>

          {data.loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="space-y-2">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-surface2" />
                  <div className="h-2.5 w-full animate-pulse rounded-full bg-surface2" />
                </div>
              ))}
            </div>
          ) : isAdmin ? (
            departmentDistribution.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-xs text-muted">
                No department or employee data available yet.
              </p>
            ) : (
              <div className="space-y-4">
                {departmentDistribution.map((dept) => (
                  <div key={dept.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-fg">{dept.name}</span>
                      <span className="text-muted">
                        {dept.count} employees ({dept.pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface2">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${dept.color}`}
                        style={{ width: `${dept.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : data.departments.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-xs text-muted">
              No departments registered yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {data.departments.map((dept) => (
                <span
                  key={dept.id}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface2/70 px-3.5 py-2 text-xs font-medium text-fg"
                >
                  <BuildingIcon className="size-3.5 text-brand dark:text-brand-hover" />
                  {dept.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Right Side Panel: Positions & Iteration 2 Status */}
        <div className="flex flex-col justify-between rounded-2xl border border-line/85 bg-surface p-6 shadow-sm">
          <div>
            <h2 className="text-sm font-semibold text-fg">
              Modules & Positions Summary
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Position structure and development status
            </p>

            <ul className="mt-4 divide-y divide-line/60 text-xs">
              <li className="flex items-center justify-between gap-2 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300">
                    <CalendarClockIcon className="size-4" />
                  </span>
                  <div>
                    <p className="font-medium text-fg">Presence Report</p>
                    <p className="text-muted">Attendance & absence summary</p>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-500/10 px-2.5 py-1 font-medium text-amber-700 dark:text-amber-300">
                  Iteration 2
                </span>
              </li>

              <li className="flex items-center justify-between gap-2 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand dark:text-brand-hover">
                    <BriefcaseIcon className="size-4" />
                  </span>
                  <div>
                    <p className="font-medium text-fg">Positions List</p>
                    <p className="text-muted">
                      {data.positions.length} positions available
                    </p>
                  </div>
                </div>
                <span className="rounded-lg bg-brand/10 px-2.5 py-1 font-medium text-brand dark:text-brand-hover">
                  Active
                </span>
              </li>

              <li className="flex items-center justify-between gap-2 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                    <ShieldCheckIcon className="size-4" />
                  </span>
                  <div>
                    <p className="font-medium text-fg">Access Control</p>
                    <p className="text-muted capitalize">
                      Role: {user?.role}
                    </p>
                  </div>
                </div>
                <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 font-medium text-emerald-700 dark:text-emerald-300">
                  Secure
                </span>
              </li>
            </ul>
          </div>

          {isAdmin ? (
            <Link
              href="/employee"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface2/60 py-2.5 text-xs font-medium text-fg transition hover:border-brand/50 hover:bg-surface2"
            >
              <span>Open Employee Page</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
          ) : (
            <div className="mt-4 rounded-xl border border-line/70 bg-surface2/50 px-3 py-2.5 text-center text-xs text-muted">
              Full directory access is available for Admin
            </div>
          )}
        </div>
      </section>

      {/* Employee Directory Table (Admin) / Position List (Non-Admin) */}
      {isAdmin ? (
        <section
          id="employees"
          className="overflow-hidden rounded-2xl border border-line/85 bg-surface shadow-sm"
        >
          <div className="flex flex-col gap-4 border-b border-line/80 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-fg">
                Employee Directory
              </h2>
              <p className="text-xs text-muted">
                Search by name, NIK, position, or filter by department
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, NIK, or position..."
                className="w-full rounded-xl border border-line bg-surface2/70 px-3.5 py-2 text-xs text-fg placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none sm:w-56"
              />
              <div className="flex flex-wrap gap-1.5">
                {departmentFilters.map((dept) => {
                  const active = selectedDept === dept;
                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setSelectedDept(dept)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "bg-brand text-white shadow-xs"
                          : "bg-surface2 text-muted hover:text-fg"
                      }`}
                    >
                      {dept}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line/80 bg-surface2/50 text-xs font-medium text-muted">
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Join Date</th>
                  <th className="px-5 py-3">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {data.loading ? (
                  [1, 2, 3].map((row) => (
                    <tr key={row}>
                      <td className="px-5 py-4" colSpan={5}>
                        <div className="h-4 w-full animate-pulse rounded bg-surface2" />
                      </td>
                    </tr>
                  ))
                ) : filteredEmployees.length > 0 ? (
                  filteredEmployees.map((emp) => (
                    <tr
                      key={emp.id}
                      className="transition-colors hover:bg-surface2/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-fg">{emp.name}</div>
                        <div className="text-xs text-muted">
                          {emp.position?.name ?? "No position assigned"} ·{" "}
                          <span className="font-mono">{emp.nik}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-fg">
                        {emp.department?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                            emp.isActive
                              ? "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300 dark:ring-emerald-400/25"
                              : "bg-rose-500/10 text-rose-700 ring-rose-600/20 dark:text-rose-300 dark:ring-rose-400/25"
                          }`}
                        >
                          {emp.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-muted">
                        {formatDate(emp.joinDate)}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">
                        {emp.email || emp.phoneNumber || "—"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-8 text-center text-xs text-muted"
                    >
                      {data.employees.length === 0
                        ? "No employee records found in the database."
                        : "No employees match the current filter."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-line/85 bg-surface p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-brand/15 text-brand dark:text-brand-hover">
              <BrandIcon className="size-5" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-fg">
                Registered Positions
              </h2>
              <p className="text-xs text-muted">
                Available roles across Ottimmo International
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {data.loading ? (
              <div className="h-8 w-40 animate-pulse rounded-xl bg-surface2" />
            ) : data.positions.length === 0 ? (
              <p className="text-xs text-muted">
                No position data available yet.
              </p>
            ) : (
              data.positions.map((pos) => (
                <span
                  key={pos.id}
                  className="inline-flex items-center rounded-xl border border-brand/25 bg-brand/10 px-3 py-1.5 text-xs font-medium text-brand dark:text-brand-hover"
                >
                  {pos.name}
                </span>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}
