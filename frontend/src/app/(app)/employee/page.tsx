"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import type { Employee, Ref, Role } from "@/lib/types";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BrandIcon,
  CheckCircleIcon,
  CloseIcon,
  EditIcon,
  PlusIcon,
  SearchIcon,
  ShieldCheckIcon,
  SpinnerIcon,
} from "@/components/Icons";

type StatusFilter = "all" | "active" | "inactive";

interface EmployeeFormState {
  nik: string;
  name: string;
  email: string;
  phoneNumber: string;
  joinDate: string;
  departmentId: string;
  positionId: string;
  createAccount: boolean;
  username: string;
  password: string;
  role: Role;
}

const EMPTY_FORM: EmployeeFormState = {
  nik: "",
  name: "",
  email: "",
  phoneNumber: "",
  joinDate: "",
  departmentId: "",
  positionId: "",
  createAccount: false,
  username: "",
  password: "",
  role: "employee",
};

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

export default function EmployeePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Ref[]>([]);
  const [positions, setPositions] = useState<Ref[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<EmployeeFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    if (!isAdmin) return;
    setPageError("");
    try {
      const [empList, deptList, posList] = await Promise.all([
        api<Employee[]>("/employees"),
        api<Ref[]>("/organization/departments").catch(() => []),
        api<Ref[]>("/organization/positions").catch(() => []),
      ]);
      setEmployees(empList);
      setDepartments(deptList);
      setPositions(posList);
    } catch (err) {
      setPageError((err as Error).message || "Failed to load employees.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [isAdmin, loadData]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, saving]);

  const counts = useMemo(() => {
    const active = employees.filter((e) => e.isActive).length;
    return {
      total: employees.length,
      active,
      inactive: employees.length - active,
    };
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      if (statusFilter === "active" && !emp.isActive) return false;
      if (statusFilter === "inactive" && emp.isActive) return false;
      if (
        departmentFilter !== "all" &&
        String(emp.department?.id ?? "") !== departmentFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        emp.name.toLowerCase().includes(q) ||
        emp.nik.toLowerCase().includes(q) ||
        (emp.email ?? "").toLowerCase().includes(q) ||
        (emp.position?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [employees, search, statusFilter, departmentFilter]);

  function openCreateModal() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(emp: Employee) {
    setEditing(emp);
    setForm({
      nik: emp.nik,
      name: emp.name,
      email: emp.email ?? "",
      phoneNumber: emp.phoneNumber ?? "",
      joinDate: emp.joinDate ? emp.joinDate.slice(0, 10) : "",
      departmentId: emp.department ? String(emp.department.id) : "",
      positionId: emp.position ? String(emp.position.id) : "",
      createAccount: false,
      username: "",
      password: "",
      role: "employee",
    });
    setFormError("");
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");

    if (!form.nik.trim() || !form.name.trim()) {
      setFormError("NIK and Full Name are required.");
      return;
    }

    if (!editing && form.createAccount) {
      if (!form.username.trim()) {
        setFormError("Username is required when creating a login account.");
        return;
      }
      if (form.password.length < 6) {
        setFormError("Password must be at least 6 characters.");
        return;
      }
    }

    setSaving(true);
    try {
      if (editing) {
        const payload = {
          nik: form.nik.trim(),
          name: form.name.trim(),
          email: form.email.trim() || null,
          phoneNumber: form.phoneNumber.trim() || null,
          joinDate: form.joinDate || null,
          departmentId: form.departmentId ? Number(form.departmentId) : null,
          positionId: form.positionId ? Number(form.positionId) : null,
        };
        const updated = await api<Employee>(`/employees/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setEmployees((prev) =>
          prev
            .map((item) => (item.id === updated.id ? updated : item))
            .sort((a, b) => a.name.localeCompare(b.name)),
        );
        setNotice(`Employee "${updated.name}" updated successfully.`);
      } else {
        const payload: Record<string, unknown> = {
          nik: form.nik.trim(),
          name: form.name.trim(),
          email: form.email.trim() || undefined,
          phoneNumber: form.phoneNumber.trim() || undefined,
          joinDate: form.joinDate || undefined,
          departmentId: form.departmentId
            ? Number(form.departmentId)
            : undefined,
          positionId: form.positionId ? Number(form.positionId) : undefined,
        };
        if (form.createAccount) {
          payload.username = form.username.trim();
          payload.password = form.password;
          payload.role = form.role;
        }
        const created = await api<Employee>("/employees", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setEmployees((prev) =>
          [...prev, created].sort((a, b) => a.name.localeCompare(b.name)),
        );
        setNotice(`Employee "${created.name}" added successfully.`);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError((err as Error).message || "Failed to save employee.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(emp: Employee) {
    const nextActive = !emp.isActive;
    setTogglingId(emp.id);
    setPageError("");
    try {
      await api<Employee | undefined>(`/employees/${emp.id}/active`, {
        method: "PATCH",
        body: JSON.stringify({ active: nextActive }),
      });
      setEmployees((prev) =>
        prev.map((item) =>
          item.id === emp.id ? { ...item, isActive: nextActive } : item,
        ),
      );
      setNotice(
        `Employee "${emp.name}" has been ${nextActive ? "activated" : "deactivated"}.`,
      );
    } catch (err) {
      setPageError(
        (err as Error).message || "Failed to update employee status.",
      );
    } finally {
      setTogglingId(null);
    }
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg py-10">
        <div className="card space-y-4 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-danger/10 text-danger">
            <ShieldCheckIcon className="size-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-fg">Access Restricted</h1>
            <p className="mt-1 text-sm text-muted">
              Only administrators can access and manage employee records.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="btn-primary mx-auto h-10 px-4 text-xs"
          >
            <span>Back to Dashboard</span>
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Primary Action */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-fg">
            Employee Management
          </h1>
          <p className="mt-0.5 text-xs text-muted">
            Add, update, and manage active status of Ottimmo International
            employees
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-indigo-500 px-4 text-xs font-semibold text-white shadow-sm shadow-brand/25 transition hover:brightness-110"
        >
          <PlusIcon className="size-4" />
          <span>Add Employee</span>
        </button>
      </section>

      {/* Summary Cards */}
      <section
        aria-label="Employee summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div className="rounded-2xl border border-line/85 bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">
              Total Employees
            </span>
            <span className="grid size-7 place-items-center rounded-lg bg-brand/10 text-brand dark:text-brand-hover">
              <BrandIcon className="size-3.5" />
            </span>
          </div>
          {loading ? (
            <div className="mt-2 h-7 w-14 animate-pulse rounded bg-surface2" />
          ) : (
            <p className="mt-2 text-2xl font-bold tracking-tight text-fg">
              {counts.total}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-line/85 bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Active</span>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              Active
            </span>
          </div>
          {loading ? (
            <div className="mt-2 h-7 w-14 animate-pulse rounded bg-surface2" />
          ) : (
            <p className="mt-2 text-2xl font-bold tracking-tight text-fg">
              {counts.active}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-line/85 bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Inactive</span>
            <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:text-rose-300">
              Inactive
            </span>
          </div>
          {loading ? (
            <div className="mt-2 h-7 w-14 animate-pulse rounded bg-surface2" />
          ) : (
            <p className="mt-2 text-2xl font-bold tracking-tight text-fg">
              {counts.inactive}
            </p>
          )}
        </div>
      </section>

      {/* Alerts */}
      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300"
        >
          <div className="flex items-center gap-2">
            <CheckCircleIcon className="size-4 shrink-0" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss message"
            className="rounded-lg p-1 opacity-70 transition hover:opacity-100"
          >
            <CloseIcon className="size-3.5" />
          </button>
        </div>
      )}

      {pageError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-medium text-danger"
        >
          <div className="flex items-center gap-2">
            <AlertCircleIcon className="size-4 shrink-0" />
            <span>{pageError}</span>
          </div>
          <button
            type="button"
            onClick={() => setPageError("")}
            aria-label="Dismiss error"
            className="rounded-lg p-1 opacity-70 transition hover:opacity-100"
          >
            <CloseIcon className="size-3.5" />
          </button>
        </div>
      )}

      {/* Filter & Employee Table */}
      <section className="overflow-hidden rounded-2xl border border-line/85 bg-surface shadow-sm">
        <div className="flex flex-col gap-3 border-b border-line/80 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "all", label: `All (${counts.total})` },
                { key: "active", label: `Active (${counts.active})` },
                { key: "inactive", label: `Inactive (${counts.inactive})` },
              ] as const
            ).map((tab) => {
              const on = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                    on
                      ? "bg-brand text-white shadow-xs"
                      : "bg-surface2 text-muted hover:text-fg"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
                <SearchIcon className="size-3.5" />
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, NIK, email..."
                className="h-9 w-full rounded-xl border border-line bg-surface2/70 pl-8.5 pr-3 text-xs text-fg placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none sm:w-56"
              />
            </div>

            <select
              aria-label="Filter by department"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="h-9 rounded-xl border border-line bg-surface2/70 px-3 text-xs text-fg focus:border-brand focus:bg-surface focus:outline-none"
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={String(dept.id)}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line/80 bg-surface2/50 text-xs font-medium text-muted">
                <th className="px-5 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Join Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {loading ? (
                [1, 2, 3, 4].map((row) => (
                  <tr key={row}>
                    <td className="px-5 py-4" colSpan={6}>
                      <div className="h-4 w-full animate-pulse rounded bg-surface2" />
                    </td>
                  </tr>
                ))
              ) : filteredEmployees.length > 0 ? (
                filteredEmployees.map((emp) => {
                  const isBusy = togglingId === emp.id;
                  return (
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
                      <td className="px-4 py-3.5 text-xs text-muted">
                        <div>{emp.email ?? "—"}</div>
                        {emp.phoneNumber && (
                          <div className="font-mono text-[11px]">
                            {emp.phoneNumber}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-muted">
                        {formatDate(emp.joinDate)}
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
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(emp)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface2/70 px-2.5 text-xs font-medium text-fg transition hover:border-brand/50 hover:bg-surface2"
                          >
                            <EditIcon className="size-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleActive(emp)}
                            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition disabled:opacity-50 ${
                              emp.isActive
                                ? "border-rose-500/30 bg-rose-500/10 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                            }`}
                          >
                            {isBusy && (
                              <SpinnerIcon className="size-3 animate-spin" />
                            )}
                            <span>
                              {emp.isActive ? "Deactivate" : "Activate"}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-muted"
                  >
                    {employees.length === 0
                      ? "No employee records yet. Click \"Add Employee\" to create one."
                      : "No employees match your current filters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            aria-hidden="true"
            onClick={() => !saving && setModalOpen(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="employee-modal-title"
            className="card relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto border-line p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2
                  id="employee-modal-title"
                  className="text-lg font-bold tracking-tight text-fg"
                >
                  {editing ? "Edit Employee" : "Add Employee"}
                </h2>
                <p className="text-xs text-muted">
                  {editing
                    ? `Update details for ${editing.name}`
                    : "Fill in employee information below"}
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="grid size-8 place-items-center rounded-lg border border-line text-muted transition hover:bg-surface2 hover:text-fg"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label text-xs" htmlFor="emp-nik">
                    NIK <span className="text-danger">*</span>
                  </label>
                  <input
                    id="emp-nik"
                    className="input h-10 text-sm"
                    placeholder="e.g. EMP-001"
                    value={form.nik}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, nik: e.target.value }))
                    }
                    required
                  />
                </div>

                <div>
                  <label className="label text-xs" htmlFor="emp-name">
                    Full Name <span className="text-danger">*</span>
                  </label>
                  <input
                    id="emp-name"
                    className="input h-10 text-sm"
                    placeholder="Employee full name"
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label text-xs" htmlFor="emp-email">
                    Email
                  </label>
                  <input
                    id="emp-email"
                    type="email"
                    className="input h-10 text-sm"
                    placeholder="name@company.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="label text-xs" htmlFor="emp-phone">
                    Phone Number
                  </label>
                  <input
                    id="emp-phone"
                    className="input h-10 text-sm"
                    placeholder="08123456789"
                    value={form.phoneNumber}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        phoneNumber: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label text-xs" htmlFor="emp-join">
                    Join Date
                  </label>
                  <input
                    id="emp-join"
                    type="date"
                    className="input h-10 px-3 text-sm"
                    value={form.joinDate}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, joinDate: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="label text-xs" htmlFor="emp-dept">
                    Department
                  </label>
                  <select
                    id="emp-dept"
                    className="input h-10 px-3 text-sm"
                    value={form.departmentId}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        departmentId: e.target.value,
                      }))
                    }
                  >
                    <option value="">— None —</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={String(dept.id)}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label text-xs" htmlFor="emp-pos">
                    Position
                  </label>
                  <select
                    id="emp-pos"
                    className="input h-10 px-3 text-sm"
                    value={form.positionId}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        positionId: e.target.value,
                      }))
                    }
                  >
                    <option value="">— None —</option>
                    {positions.map((pos) => (
                      <option key={pos.id} value={String(pos.id)}>
                        {pos.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {!editing && (
                <div className="rounded-xl border border-line/80 bg-surface2/45 p-3.5">
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-fg">
                    <input
                      type="checkbox"
                      checked={form.createAccount}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          createAccount: e.target.checked,
                        }))
                      }
                      className="size-4 accent-brand"
                    />
                    <span>Create login account for this employee</span>
                  </label>

                  {form.createAccount && (
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="label text-xs" htmlFor="emp-username">
                          Username <span className="text-danger">*</span>
                        </label>
                        <input
                          id="emp-username"
                          className="input h-10 text-sm"
                          placeholder="Username"
                          autoCapitalize="none"
                          value={form.username}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              username: e.target.value,
                            }))
                          }
                          required={form.createAccount}
                        />
                      </div>

                      <div>
                        <label className="label text-xs" htmlFor="emp-password">
                          Password <span className="text-danger">*</span>
                        </label>
                        <input
                          id="emp-password"
                          type="password"
                          className="input h-10 text-sm"
                          placeholder="Min. 6 chars"
                          minLength={6}
                          value={form.password}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              password: e.target.value,
                            }))
                          }
                          required={form.createAccount}
                        />
                      </div>

                      <div>
                        <label className="label text-xs" htmlFor="emp-role">
                          Role
                        </label>
                        <select
                          id="emp-role"
                          className="input h-10 px-3 text-sm"
                          value={form.role}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              role: e.target.value as Role,
                            }))
                          }
                        >
                          <option value="employee">Employee</option>
                          <option value="manager">Manager</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
                >
                  <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="btn-ghost h-10 px-4 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary h-10 px-5 text-xs"
                >
                  {saving && <SpinnerIcon className="size-3.5 animate-spin" />}
                  <span>
                    {saving
                      ? "Saving..."
                      : editing
                        ? "Save Changes"
                        : "Create Employee"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
