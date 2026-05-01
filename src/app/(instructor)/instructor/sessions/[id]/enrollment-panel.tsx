"use client";

import { useState } from "react";
import { enrollStudents } from "../actions";

interface EnrolledStudent { email: string; full_name: string | null }

interface Props {
  classId: string;
  enrolled: EnrolledStudent[];
}

export function EnrollmentPanel({ classId, enrolled }: Props) {
  const [input, setInput] = useState("");
  const [results, setResults] = useState<{ email: string; ok: boolean; message: string }[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const emails = input.split(/[\n,]/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!emails.length) return;
    setLoading(true);
    const res = await enrollStudents(classId, emails);
    setResults(res);
    setLoading(false);
    if (res.some((r) => r.ok)) setInput("");
  }

  return (
    <div className="rounded-md border border-border-default bg-surface p-5 space-y-4">
      <div>
        <p className="text-(length:--font-size-label) font-medium uppercase tracking-widest text-text-secondary mb-3">
          Enrolled students ({enrolled.length})
        </p>
        {enrolled.length === 0 ? (
          <p className="text-(length:--font-size-body-sm) text-text-tertiary">No students enrolled yet.</p>
        ) : (
          <ul className="space-y-1">
            {enrolled.map((s) => (
              <li key={s.email} className="text-(length:--font-size-body-sm) text-text-secondary" style={{ fontFamily: "var(--font-mono)" }}>
                {s.full_name ? `${s.full_name} <${s.email}>` : s.email}
              </li>
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={3}
          placeholder={"student1@uni.edu\nstudent2@uni.edu"}
          className="w-full rounded-md border border-border-default bg-canvas px-3 py-2 text-(length:--font-size-body-sm) text-text-primary focus:outline-none focus:ring-2 focus:ring-accent resize-none"
          style={{ fontFamily: "var(--font-mono)" }}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-md bg-accent px-4 py-1.5 text-(length:--font-size-body-sm) font-medium text-accent-text hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? "Enrolling…" : "Enroll students"}
        </button>

        {results.length > 0 && (
          <ul className="space-y-1 mt-1">
            {results.map((r) => (
              <li key={r.email} className="flex gap-2 text-(length:--font-size-body-sm)" style={{ fontFamily: "var(--font-mono)" }}>
                <span className={r.ok ? "text-[#2d6a4f] dark:text-[#52b788]" : "text-[#8b2d2d] dark:text-[#c46b6b]"}>
                  {r.ok ? "✓" : "✗"}
                </span>
                <span>{r.email}</span>
                {!r.ok && <span className="text-text-tertiary">— {r.message}</span>}
              </li>
            ))}
          </ul>
        )}
      </form>
    </div>
  );
}
