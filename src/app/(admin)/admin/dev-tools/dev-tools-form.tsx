"use client";

import { useState } from "react";
import { addUsers, type AddUserResult } from "./actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const ROLES = ["student", "instructor", "admin"] as const;
type Role = (typeof ROLES)[number];

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text).catch(() => {});
}

function ResultRow({ result }: { result: AddUserResult }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    if (!result.tempPassword) return;
    copyToClipboard(result.tempPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <li className="text-[length:var(--font-size-body-sm)] space-y-1" style={{ fontFamily: "var(--font-mono)" }}>
      <div className="flex gap-3 items-center">
        <span className={result.ok ? "text-[#2d6a4f] dark:text-[#52b788]" : "text-[#8b2d2d] dark:text-[#c46b6b]"}>
          {result.ok ? "✓" : "✗"}
        </span>
        <span>{result.email}</span>
        {!result.ok && <span className="text-text-tertiary">— {result.message}</span>}
      </div>
      {result.tempPassword && (
        <div className="flex gap-2 items-center pl-6">
          <span className="text-text-secondary">Password:</span>
          <code className="bg-surface-alt px-2 py-0.5 rounded text-text-primary tracking-wider">
            {result.tempPassword}
          </code>
          <button
            type="button"
            onClick={copy}
            className="text-text-tertiary hover:text-text-primary text-xs shrink-0"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      )}
    </li>
  );
}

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
      <h2 className="text-[length:var(--font-size-label)] font-medium uppercase tracking-widest text-text-secondary">
        Create accounts
      </h2>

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
              />
              {r}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="emails" className="text-[length:var(--font-size-body-sm)]">
          Email addresses (one per line)
        </Label>
        <Textarea
          id="emails"
          value={emails}
          onChange={(e) => setEmails(e.target.value)}
          rows={5}
          placeholder={"student1@uni.edu\nstudent2@uni.edu"}
          style={{ fontFamily: "var(--font-mono)" }}
          className="text-[length:var(--font-size-body-sm)]"
        />
      </div>

      <p className="text-[length:var(--font-size-body-sm)] text-text-secondary">
        A temporary password will be generated for each account. Share it with the user directly.
      </p>

      <Button type="submit" disabled={loading || !emails.trim()}>
        {loading ? "Creating…" : "Create accounts"}
      </Button>

      {results.length > 0 && (
        <ul className="space-y-3 mt-2 pt-4 border-t border-border-subtle">
          {results.map((r) => (
            <ResultRow key={r.email} result={r} />
          ))}
        </ul>
      )}
    </form>
  );
}
