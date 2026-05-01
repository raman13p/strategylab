"use client";

import { useState } from "react";
import { addUsers, getSignInLink, type AddUserResult } from "./actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

const ROLES = ["student", "instructor", "admin"] as const;
type Role = (typeof ROLES)[number];

function SignInLinkRow({ result }: { result: AddUserResult }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    if (!result.signInLink) return;
    navigator.clipboard.writeText(result.signInLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <li className="text-(length:--font-size-body-sm) space-y-1" style={{ fontFamily: "var(--font-mono)" }}>
      <div className="flex gap-3 items-center">
        <span className={result.ok ? "text-[#2d6a4f] dark:text-[#52b788]" : "text-[#8b2d2d] dark:text-[#c46b6b]"}>
          {result.ok ? "✓" : "✗"}
        </span>
        <span>{result.email}</span>
        {!result.ok && <span className="text-text-tertiary">— {result.message}</span>}
      </div>
      {result.signInLink && (
        <div className="flex gap-2 items-center pl-6">
          <a
            href={result.signInLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2d4a6b] dark:text-[#6b8fc4] underline underline-offset-2 truncate max-w-[420px]"
          >
            Sign-in link
          </a>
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

  const [linkEmail, setLinkEmail] = useState("");
  const [linkResult, setLinkResult] = useState<AddUserResult | null>(null);
  const [linkLoading, setLinkLoading] = useState(false);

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

  async function handleGetLink(e: React.FormEvent) {
    e.preventDefault();
    setLinkLoading(true);
    const res = await getSignInLink(linkEmail.trim().toLowerCase());
    setLinkResult(res);
    setLinkLoading(false);
  }

  return (
    <div className="space-y-10">
      {/* Create accounts */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <h2 className="text-(length:--font-size-label) font-medium uppercase tracking-widest text-text-secondary">
          Create accounts
        </h2>

        <div className="space-y-2">
          <Label className="text-(length:--font-size-body-sm)">Role</Label>
          <div className="flex gap-5">
            {ROLES.map((r) => (
              <label
                key={r}
                className="flex items-center gap-2 cursor-pointer text-(length:--font-size-body-sm) capitalize"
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
          <Label htmlFor="emails" className="text-(length:--font-size-body-sm)">
            Email addresses (one per line)
          </Label>
          <Textarea
            id="emails"
            value={emails}
            onChange={(e) => setEmails(e.target.value)}
            rows={5}
            placeholder={"student1@uni.edu\nstudent2@uni.edu"}
            style={{ fontFamily: "var(--font-mono)" }}
            className="text-(length:--font-size-body-sm)"
          />
        </div>

        <Button type="submit" disabled={loading || !emails.trim()}>
          {loading ? "Creating…" : "Create accounts"}
        </Button>

        {results.length > 0 && (
          <ul className="space-y-3 mt-2">
            {results.map((r) => (
              <SignInLinkRow key={r.email} result={r} />
            ))}
          </ul>
        )}
      </form>

      <Separator />

      {/* Get link for existing user */}
      <form onSubmit={handleGetLink} className="space-y-4">
        <h2 className="text-(length:--font-size-label) font-medium uppercase tracking-widest text-text-secondary">
          Get sign-in link for existing user
        </h2>
        <div className="flex gap-3 items-end">
          <div className="space-y-2 flex-1">
            <Label htmlFor="link-email" className="text-(length:--font-size-body-sm)">
              Email
            </Label>
            <Input
              id="link-email"
              type="email"
              value={linkEmail}
              onChange={(e) => setLinkEmail(e.target.value)}
              placeholder="user@uni.edu"
              className="text-(length:--font-size-body-sm)"
              style={{ fontFamily: "var(--font-mono)" }}
            />
          </div>
          <Button type="submit" disabled={linkLoading || !linkEmail.trim()}>
            {linkLoading ? "Generating…" : "Get link"}
          </Button>
        </div>

        {linkResult && <SignInLinkRow result={linkResult} />}
      </form>
    </div>
  );
}
