"use client";

import React, { useEffect, useState } from "react";
import { KeyRound, Plus, ShieldCheck, Trash2, UserCheck, UserX } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "CO_FOUNDER" | "ADMIN" | "EDITOR";
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export function UsersAdminPanel({
  currentUserId,
  currentUserRole,
  onNotify,
}: {
  currentUserId: string;
  currentUserRole: "CO_FOUNDER" | "ADMIN" | "EDITOR";
  onNotify: (msg: string) => void;
}) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "ADMIN" as "CO_FOUNDER" | "ADMIN" | "EDITOR",
  });
  const [resetPasswords, setResetPasswords] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const data = await res.json();
      setUsers(data.users || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (currentUserRole === "EDITOR") {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted">
        Only Co-Founders and Admins can manage admin accounts.
      </div>
    );
  }

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to create admin");
        return;
      }
      onNotify(`Added admin account for ${data.user.email}`);
      setForm({ name: "", email: "", password: "", role: "ADMIN" });
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (u: AdminUser) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !u.active }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Failed to update account");
      return;
    }
    onNotify(u.active ? "Admin deactivated" : "Admin activated");
    load();
  };

  const resetPassword = async (id: string) => {
    const newPass = resetPasswords[id];
    if (!newPass || newPass.length < 6) {
      onNotify("New password must be at least 6 characters");
      return;
    }
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPass }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Failed to update password");
      return;
    }
    onNotify("Password updated");
    setResetPasswords((prev) => ({ ...prev, [id]: "" }));
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Failed to delete account");
      return;
    }
    onNotify("Admin account removed");
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold">
          Admin &amp; Co-Founder Accounts ({users.length})
        </h2>
        <p className="text-xs text-muted mt-1">
          Add additional Co-Founder, Admin, or Editor login credentials.
        </p>
      </div>

      {/* Add New Admin Form */}
      <form
        onSubmit={createUser}
        className="glass-panel rounded-2xl p-6 space-y-4 border border-violet-500/35 text-xs"
      >
        <h3 className="font-display text-lg font-bold flex items-center gap-2">
          <Plus className="h-4 w-4 text-cyan-400" />
          Add New Admin Account
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full Name (e.g. Ayush Saxena) *"
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 outline-none focus:border-violet-500"
          />
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Admin Email *"
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 outline-none focus:border-violet-500"
          />
          <input
            required
            type="password"
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Password (min 6 chars) *"
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 outline-none focus:border-violet-500"
          />
          <select
            value={form.role}
            onChange={(e) =>
              setForm({
                ...form,
                role: e.target.value as "CO_FOUNDER" | "ADMIN" | "EDITOR",
              })
            }
            className="rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 outline-none focus:border-violet-500"
          >
            {currentUserRole === "CO_FOUNDER" && (
              <option value="CO_FOUNDER">CO_FOUNDER (Full Access)</option>
            )}
            <option value="ADMIN">ADMIN (Full Content &amp; Ops)</option>
            <option value="EDITOR">EDITOR (Blog, Ops, Hackathons)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 font-bold text-white disabled:opacity-50"
        >
          <ShieldCheck className="h-4 w-4" />
          {submitting ? "Creating..." : "Create Admin Account"}
        </button>
      </form>

      {/* Existing Users List */}
      <div className="space-y-3">
        {users.map((u) => {
          const isSelf = u.id === currentUserId;
          return (
            <div
              key={u.id}
              className="glass-card rounded-2xl p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-sm">{u.name}</p>
                    <span className="rounded-full border border-violet-500/35 bg-violet-500/15 px-2.5 py-0.5 font-mono text-[10px] text-violet-200">
                      {u.role}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                        u.active
                          ? "border border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                          : "border border-rose-500/35 bg-rose-500/10 text-rose-300"
                      }`}
                    >
                      {u.active ? "Active" : "Disabled"}
                    </span>
                    {isSelf && (
                      <span className="font-mono text-[10px] text-cyan-300">
                        (You)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-cyan-300 mt-0.5">{u.email}</p>
                  <p className="text-[11px] text-muted mt-0.5 font-mono">
                    Last login: {u.lastLoginAt ? formatDate(u.lastLoginAt) : "Never"}
                  </p>
                </div>

                {!isSelf && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleActive(u)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs hover:border-cyan-400"
                    >
                      {u.active ? (
                        <>
                          <UserX className="h-3.5 w-3.5 text-amber-300" /> Disable
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-3.5 w-3.5 text-emerald-300" /> Enable
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(u.id)}
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                      title="Delete Account"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10 text-xs">
                <input
                  type="password"
                  value={resetPasswords[u.id] || ""}
                  onChange={(e) =>
                    setResetPasswords((prev) => ({
                      ...prev,
                      [u.id]: e.target.value,
                    }))
                  }
                  placeholder="Reset password (min 6 chars)"
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => resetPassword(u.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/30"
                >
                  <KeyRound className="h-3.5 w-3.5" /> Update Password
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
