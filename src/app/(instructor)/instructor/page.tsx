import Link from "next/link";

export default function InstructorDashboard() {
  const metrics = ["Classes", "Active sessions", "Students enrolled"];

  return (
    <div className="page-enter space-y-12">
      <div>
        <p className="text-[length:var(--font-size-label)] text-text-secondary mb-3 uppercase tracking-widest">
          Your classes
        </p>
        <h1
          className="text-[length:var(--font-size-display-lg)] font-medium tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Instructor dashboard
        </h1>
        <p className="text-[length:var(--font-size-body)] text-text-secondary mt-2">
          Create a session to run a live game with your class.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {metrics.map((label) => (
          <div
            key={label}
            style={{ borderWidth: "0.5px" }}
            className="bg-surface border border-border-default rounded-md p-6"
          >
            <p className="text-[length:var(--font-size-label)] text-text-secondary uppercase tracking-widest mb-2">
              {label}
            </p>
            <p
              className="text-[length:var(--font-size-display)] text-text-tertiary"
              style={{ fontFamily: "var(--font-display)" }}
            >
              —
            </p>
          </div>
        ))}
      </div>

      <div className="flex gap-4">
        <Link
          href="/instructor/sessions"
          className="inline-flex items-center gap-2 rounded-md bg-brand-accent px-5 py-2.5 text-(length:--font-size-body-sm) font-medium text-brand-accent-text hover:opacity-90 transition-opacity"
        >
          Manage sessions →
        </Link>
        <Link
          href="/instructor/sessions/new"
          className="inline-flex items-center gap-2 rounded-md border border-border-default px-5 py-2.5 text-(length:--font-size-body-sm) text-text-secondary hover:text-text-primary transition-colors"
        >
          New session
        </Link>
      </div>
    </div>
  );
}
