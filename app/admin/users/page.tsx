"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useShop } from "@/components/ShopProvider";

interface DbUserRow {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  licensePlate: string;
  role: string;
  createdAt: string;
  _count?: {
    orders: number;
    appointments: number;
  };
}

export default function AdminUsersPage() {
  const { currentUser } = useShop();

  const [users, setUsers] = useState<DbUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "customer" | "admin">("all");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [licensePlate, setLicensePlate] = useState("");
  const [role, setRole] = useState<"customer" | "admin">("customer");
  const [emailVerified, setEmailVerified] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { users: [] }))
      .then((data) => {
        if (active && Array.isArray(data.users)) {
          setUsers(data.users);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setEmail("");
    setPassword("");
    setPhone("");
    setLicensePlate("");
    setRole("customer");
    setEmailVerified(true);
    setError("");
  };

  const startEdit = (u: DbUserRow) => {
    setEditingId(u.id);
    setName(u.name);
    setEmail(u.email);
    setPassword("");
    setPhone(u.phone || "");
    setLicensePlate(u.licensePlate || "");
    setRole(u.role === "admin" ? "admin" : "customer");
    setEmailVerified(u.emailVerified);
    setError("");
    setSuccess("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const res = await fetch(
        editingId ? `/api/admin/users/${editingId}` : "/api/admin/users",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            editingId
              ? {
                  name,
                  phone,
                  licensePlate,
                  role,
                  emailVerified,
                }
              : {
                  name,
                  email,
                  password,
                  phone,
                  licensePlate,
                  role,
                  emailVerified,
                }
          ),
        }
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to save user.");
        setSubmitting(false);
        return;
      }

      if (editingId) {
        setUsers((prev) =>
          prev.map((item) => (item.id === editingId ? data.user : item))
        );
        setSuccess(`Updated user "${data.user.name}".`);
      } else {
        setUsers((prev) => [data.user, ...prev]);
        setSuccess(`Created user "${data.user.name}".`);
      }

      resetForm();
      setShowForm(false);
    } catch {
      setError("Network error while saving user.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickPatch = async (
    u: DbUserRow,
    patch: Partial<{ role: "customer" | "admin"; emailVerified: boolean }>
  ) => {
    setError("");
    setSuccess("");
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Failed to update user.");
      return;
    }
    setUsers((prev) =>
      prev.map((item) => (item.id === u.id ? data.user : item))
    );
    setSuccess(`Updated "${u.name}".`);
  };

  const handleDelete = async (u: DbUserRow) => {
    if (
      !window.confirm(
        `Delete user "${u.name}" (${u.email})? Their past orders and appointments will remain in history without a linked account.`
      )
    ) {
      return;
    }
    setError("");
    setSuccess("");
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Failed to delete user.");
      return;
    }
    setUsers((prev) => prev.filter((item) => item.id !== u.id));
    setSuccess(`Deleted user "${u.name}".`);
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.phone || "").toLowerCase().includes(q) ||
          (u.licensePlate || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, roleFilter, search]);

  const adminCount = users.filter((u) => u.role === "admin").length;
  const verifiedCount = users.filter((u) => u.emailVerified).length;

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Users &amp; Accounts ({users.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Create, edit, verify, promote/demote roles, or remove registered accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm && editingId) {
              resetForm();
            } else {
              if (!showForm) resetForm();
              setShowForm((prev) => !prev);
            }
          }}
          className="h-10 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold transition-colors cursor-pointer shrink-0"
        >
          {showForm ? "Close Form" : "+ Add User"}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-bold uppercase text-slate-400">Total Users</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{users.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-bold uppercase text-slate-400">Customers</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {users.length - adminCount}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-bold uppercase text-slate-400">Admins</div>
          <div className="text-2xl font-extrabold text-[#0066FF] mt-1">{adminCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-bold uppercase text-slate-400">Verified Emails</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{verifiedCount}</div>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
          {success}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              {editingId ? `Edit User: ${name}` : "Create New User"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Cancel edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Full Name *
              </label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email *
              </label>
              <input
                required
                disabled={Boolean(editingId)}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            {!editingId && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Password (min 8 chars) *
                </label>
                <input
                  required
                  minLength={8}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                License Plate
              </label>
              <input
                type="text"
                placeholder="1-ABC-234"
                value={licensePlate}
                onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Role
              </label>
              <select
                value={role}
                disabled={editingId === currentUser?.id}
                onChange={(e) => setRole(e.target.value as "customer" | "admin")}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm bg-white disabled:bg-slate-100"
              >
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={emailVerified}
              onChange={(e) => setEmailVerified(e.target.checked)}
              className="w-4 h-4 rounded accent-[#0066FF]"
            />
            Email Verified (can sign in immediately)
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="h-10 px-4 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
            >
              {submitting
                ? "Saving..."
                : editingId
                ? "Save Changes"
                : "Create User"}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <input
            type="search"
            placeholder="Search name, email, phone, or plate..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-80 h-10 rounded-xl border border-slate-300 px-3 text-sm"
          />

          <div className="flex items-center gap-2">
            {(["all", "customer", "admin"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`h-9 px-3.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                  roleFilter === r
                    ? "bg-[#0066FF] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {r === "all" ? "All Roles" : `${r}s`}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No users match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Plate</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Activity</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          <span>{u.name}</span>
                          {isSelf && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{u.email}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {u.phone || "—"}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-800">
                        {u.licensePlate || "—"}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickPatch(u, {
                              emailVerified: !u.emailVerified,
                            })
                          }
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer ${
                            u.emailVerified
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                          }`}
                          title="Click to toggle verification"
                        >
                          {u.emailVerified ? "Verified" : "Unverified"}
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                            u.role === "admin"
                              ? "bg-blue-50 text-[#0066FF]"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        <div>
                          {u._count?.orders ?? 0} orders •{" "}
                          {u._count?.appointments ?? 0} appts
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Joined {new Date(u.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => startEdit(u)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Edit
                        </button>
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => handleDelete(u)}
                            className="px-2.5 py-1 rounded-lg border border-red-200 hover:bg-red-50 text-xs font-semibold text-red-600 cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
