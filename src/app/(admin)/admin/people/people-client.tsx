"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { changeRole, removeUser, addPerson, getSignInLinkForUser } from "./actions";
import type { Database } from "@/lib/types/database";

type UserRole = Database["public"]["Enums"]["user_role"];

interface Person {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
}

const ROLES: UserRole[] = ["student", "instructor", "admin"];
const ROLE_TABS = ["all", ...ROLES] as const;
type Tab = (typeof ROLE_TABS)[number];

const ROLE_LABEL: Record<UserRole, string> = {
  student: "Student",
  instructor: "Instructor",
  admin: "Admin",
};

const ROLE_COLOR: Record<UserRole, string> = {
  student: "text-[#2d4a6b] dark:text-[#6b8fc4]",
  instructor: "text-[#2d4a3e] dark:text-[#6ba585]",
  admin: "text-[#8b6914] dark:text-[#c8a04d]",
};

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text).catch(() => {});
}

export function PeopleClient({ initialPeople }: { initialPeople: Person[] }) {
  const router = useRouter();
  const [people, setPeople] = useState<Person[]>(initialPeople);

  // Sync state when server re-renders with fresh data (e.g. after router.refresh())
  useEffect(() => { setPeople(initialPeople); }, [initialPeople]);
  const [tab, setTab] = useState<Tab>("all");
  const [pendingRole, setPendingRole] = useState<Record<string, boolean>>({});
  const [pendingRemove, setPendingRemove] = useState<Record<string, boolean>>({});
  const [removeConfirm, setRemoveConfirm] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Add person form
  const [addEmail, setAddEmail] = useState("");
  const [addRole, setAddRole] = useState<UserRole>("student");
  const [addResult, setAddResult] = useState<{ ok: boolean; message: string; signInLink?: string } | null>(null);
  const [addPending, startAddTransition] = useTransition();

  // Link generation
  const [linkEmail, setLinkEmail] = useState("");
  const [linkResult, setLinkResult] = useState<{ ok: boolean; signInLink?: string; message: string } | null>(null);
  const [linkPending, startLinkTransition] = useTransition();

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  const filtered = tab === "all" ? people : people.filter((p) => p.role === tab);

  async function handleRoleChange(person: Person, newRole: UserRole) {
    if (newRole === person.role) return;
    setPendingRole((prev) => ({ ...prev, [person.id]: true }));
    const res = await changeRole(person.id, newRole);
    if (res.ok) {
      setPeople((prev) => prev.map((p) => (p.id === person.id ? { ...p, role: newRole } : p)));
      showToast(`Role updated for ${person.email}`);
    } else {
      showToast(`Error: ${res.message}`);
    }
    setPendingRole((prev) => ({ ...prev, [person.id]: false }));
  }

  async function handleRemove(id: string) {
    if (removeConfirm !== id) {
      setRemoveConfirm(id);
      return;
    }
    setRemoveConfirm(null);
    setPendingRemove((prev) => ({ ...prev, [id]: true }));
    const res = await removeUser(id);
    if (res.ok) {
      setPeople((prev) => prev.filter((p) => p.id !== id));
      showToast("User removed");
    } else {
      showToast(`Error: ${res.message}`);
    }
    setPendingRemove((prev) => ({ ...prev, [id]: false }));
  }

  function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    const email = addEmail.trim().toLowerCase();
    if (!email) return;
    setAddResult(null);
    startAddTransition(async () => {
      const res = await addPerson(email, addRole);
      setAddResult(res);
      if (res.ok) {
        setAddEmail("");
        router.refresh();
      }
    });
  }

  function handleLinkSubmit(e: React.FormEvent) {
    e.preventDefault();
    const email = linkEmail.trim().toLowerCase();
    if (!email) return;
    setLinkResult(null);
    startLinkTransition(async () => {
      const res = await getSignInLinkForUser(email);
      setLinkResult(res);
    });
  }

  const counts: Record<Tab, number> = {
    all: people.length,
    student: people.filter((p) => p.role === "student").length,
    instructor: people.filter((p) => p.role === "instructor").length,
    admin: people.filter((p) => p.role === "admin").length,
  };

  return (
    <div className="space-y-8">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 rounded-md bg-surface border border-border-default px-4 py-2 text-(length:--font-size-body-sm) text-text-primary shadow-md">
          {toast}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border-subtle">
        {ROLE_TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 text-(length:--font-size-body-sm) font-medium capitalize transition-colors border-b-2 -mb-px ${
              tab === t
                ? "border-accent text-text-primary"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            {t === "all" ? "All" : ROLE_LABEL[t as UserRole]}{" "}
            <span className="text-text-tertiary font-normal">({counts[t]})</span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-md border border-border-default overflow-hidden">
        <table className="w-full text-(length:--font-size-body-sm)">
          <thead>
            <tr className="bg-surface-alt border-b border-border-subtle">
              <th className="text-left px-4 py-2.5 text-(length:--font-size-label) text-text-secondary uppercase tracking-widest font-medium">
                User
              </th>
              <th className="text-left px-4 py-2.5 text-(length:--font-size-label) text-text-secondary uppercase tracking-widest font-medium w-36">
                Role
              </th>
              <th className="text-left px-4 py-2.5 text-(length:--font-size-label) text-text-secondary uppercase tracking-widest font-medium w-32">
                Added
              </th>
              <th className="w-24 px-4 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-text-tertiary">
                  No users in this group.
                </td>
              </tr>
            )}
            {filtered.map((person) => (
              <tr key={person.id} className="bg-surface hover:bg-surface-alt transition-colors">
                <td className="px-4 py-3">
                  <p className="text-text-primary" style={{ fontFamily: "var(--font-mono)" }}>
                    {person.email}
                  </p>
                  {person.full_name && (
                    <p className="text-text-tertiary text-(length:--font-size-label) mt-0.5">{person.full_name}</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={person.role}
                    disabled={pendingRole[person.id]}
                    onChange={(e) => handleRoleChange(person, e.target.value as UserRole)}
                    className={`rounded border border-border-default bg-canvas px-2 py-0.5 text-(length:--font-size-body-sm) focus:outline-none focus:ring-1 focus:ring-accent ${ROLE_COLOR[person.role]} disabled:opacity-50`}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABEL[r]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-text-tertiary tabular-nums">
                  {new Date(person.created_at).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </td>
                <td className="px-4 py-3 text-right">
                  {removeConfirm === person.id ? (
                    <span className="inline-flex gap-2 items-center">
                      <button
                        onClick={() => handleRemove(person.id)}
                        disabled={pendingRemove[person.id]}
                        className="text-(length:--font-size-body-sm) text-[#8b2d2d] dark:text-[#c46b6b] hover:underline disabled:opacity-50"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setRemoveConfirm(null)}
                        className="text-(length:--font-size-body-sm) text-text-tertiary hover:text-text-secondary"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      onClick={() => handleRemove(person.id)}
                      disabled={pendingRemove[person.id]}
                      className="text-(length:--font-size-body-sm) text-text-tertiary hover:text-[#8b2d2d] dark:hover:text-[#c46b6b] transition-colors disabled:opacity-50"
                    >
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add person */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-md border border-border-default bg-surface p-5 space-y-4">
          <p className="text-(length:--font-size-label) font-medium uppercase tracking-widest text-text-secondary">
            Add person
          </p>
          <form onSubmit={handleAddSubmit} className="space-y-3">
            <input
              type="email"
              value={addEmail}
              onChange={(e) => setAddEmail(e.target.value)}
              placeholder="email@university.edu"
              className="w-full rounded-md border border-border-default bg-canvas px-3 py-2 text-(length:--font-size-body-sm) text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
              style={{ fontFamily: "var(--font-mono)" }}
            />
            <div className="flex gap-2 items-center">
              <select
                value={addRole}
                onChange={(e) => setAddRole(e.target.value as UserRole)}
                className="rounded-md border border-border-default bg-canvas px-3 py-2 text-(length:--font-size-body-sm) text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABEL[r]}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={addPending || !addEmail.trim()}
                className="rounded-md bg-accent px-4 py-2 text-(length:--font-size-body-sm) font-medium text-accent-text hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {addPending ? "Adding…" : "Add"}
              </button>
            </div>
          </form>

          {addResult && (
            <div className="space-y-1">
              <p className={`text-(length:--font-size-body-sm) ${addResult.ok ? "text-[#2d6a4f] dark:text-[#52b788]" : "text-[#8b2d2d] dark:text-[#c46b6b]"}`}>
                {addResult.ok ? "✓" : "✗"} {addResult.message}
              </p>
              {addResult.signInLink && (
                <div className="flex gap-2 items-start">
                  <input
                    readOnly
                    value={addResult.signInLink}
                    className="flex-1 min-w-0 rounded border border-border-default bg-canvas px-2 py-1 text-(length:--font-size-label) text-text-tertiary truncate"
                    style={{ fontFamily: "var(--font-mono)" }}
                  />
                  <button
                    onClick={() => copyToClipboard(addResult.signInLink!)}
                    className="rounded border border-border-default bg-canvas px-2 py-1 text-(length:--font-size-label) text-text-secondary hover:text-text-primary transition-colors shrink-0"
                  >
                    Copy
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Get sign-in link */}
        <div className="rounded-md border border-border-default bg-surface p-5 space-y-4">
          <p className="text-(length:--font-size-label) font-medium uppercase tracking-widest text-text-secondary">
            Get sign-in link
          </p>
          <form onSubmit={handleLinkSubmit} className="space-y-3">
            <input
              type="email"
              value={linkEmail}
              onChange={(e) => setLinkEmail(e.target.value)}
              placeholder="existing@university.edu"
              className="w-full rounded-md border border-border-default bg-canvas px-3 py-2 text-(length:--font-size-body-sm) text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
              style={{ fontFamily: "var(--font-mono)" }}
            />
            <button
              type="submit"
              disabled={linkPending || !linkEmail.trim()}
              className="rounded-md bg-accent px-4 py-2 text-(length:--font-size-body-sm) font-medium text-accent-text hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {linkPending ? "Generating…" : "Generate link"}
            </button>
          </form>

          {linkResult && (
            <div className="space-y-1">
              <p className={`text-(length:--font-size-body-sm) ${linkResult.ok ? "text-[#2d6a4f] dark:text-[#52b788]" : "text-[#8b2d2d] dark:text-[#c46b6b]"}`}>
                {linkResult.ok ? "✓" : "✗"} {linkResult.message}
              </p>
              {linkResult.signInLink && (
                <div className="flex gap-2 items-start">
                  <input
                    readOnly
                    value={linkResult.signInLink}
                    className="flex-1 min-w-0 rounded border border-border-default bg-canvas px-2 py-1 text-(length:--font-size-label) text-text-tertiary truncate"
                    style={{ fontFamily: "var(--font-mono)" }}
                  />
                  <button
                    onClick={() => copyToClipboard(linkResult.signInLink!)}
                    className="rounded border border-border-default bg-canvas px-2 py-1 text-(length:--font-size-label) text-text-secondary hover:text-text-primary transition-colors shrink-0"
                  >
                    Copy
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
