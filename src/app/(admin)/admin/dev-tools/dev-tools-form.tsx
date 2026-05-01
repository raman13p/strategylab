"use client";

import { useState } from "react";
import { addUsers, type AddUserResult } from "./actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const ROLES = ["student", "instructor", "admin"] as const;
type Role = (typeof ROLES)[number];

export function DevToolsForm() {
  const [emails, setEmails] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [results, setResults] = useState<AddUserResult[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const emailList = emails
      .split("\n")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const res = await addUsers({ emails: emailList, role });
    setResults(res);
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label className="text-[length:var(--font-size-body-sm)]">Role</Label>
        <div className="flex gap-5">
          {ROLES.map((r) => (
            <label
              key={r}
              className="flex items-center gap-2 cursor-pointer text-[length:var(--font-size-body-sm)] capitalize"
            >
              <input
                type="radio"
                name="role"
                value={r}
                checked={role === r}
                onChange={() => setRole(r)}
                className="accent-brand-accent"
              />
              {r}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="emails"
          className="text-[length:var(--font-size-body-sm)]"
        >
          Email addresses (one per line)
        </Label>
        <Textarea
          id="emails"
          value={emails}
          onChange={(e) => setEmails(e.target.value)}
          rows={6}
          placeholder={"student1@uni.edu\nstudent2@uni.edu"}
          style={{ fontFamily: "var(--font-mono)" }}
          className="text-[length:var(--font-size-body-sm)]"
        />
      </div>

      <Button type="submit" disabled={loading || !emails.trim()}>
        {loading ? "Creating…" : "Create accounts"}
      </Button>

      {results.length > 0 && (
        <ul className="space-y-1">
          {results.map((r) => (
            <li
              key={r.email}
              className="text-[length:var(--font-size-body-sm)] flex gap-3"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              <span
                className={
                  r.ok ? "text-status-success" : "text-status-danger"
                }
              >
                {r.ok ? "✓" : "✗"}
              </span>
              <span>{r.email}</span>
              {!r.ok && (
                <span className="text-text-tertiary">— {r.message}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
