import Link from "next/link";

export default function StudentDashboard() {
  const metrics = ["Practice runs", "Play sessions", "Classes enrolled"];

  return (
    <div className="page-enter space-y-12">
      <div>
        <p className="text-(length:--font-size-label) text-text-secondary mb-3 uppercase tracking-widest">
          Your activity
        </p>
        <h1
          className="text-(length:--font-size-display-lg) font-medium tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Dashboard
        </h1>
        <p className="text-(length:--font-size-body) text-text-secondary mt-2">
          Sessions your instructor has assigned will appear here.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {metrics.map((label) => (
          <div
            key={label}
            style={{ borderWidth: "0.5px" }}
            className="bg-surface border border-border-default rounded-md p-6"
          >
            <p className="text-(length:--font-size-label) text-text-secondary uppercase tracking-widest mb-2">
              {label}
            </p>
            <p
              className="text-(length:--font-size-display) text-text-tertiary"
              style={{ fontFamily: "var(--font-display)" }}
            >
              —
            </p>
          </div>
        ))}
      </div>

      <div className="flex gap-6">
        <div>
          <p className="text-(length:--font-size-label) text-text-secondary mb-3 uppercase tracking-widest">
            Practice
          </p>
          <Link
            href="/student/practice"
            className="inline-flex items-center gap-2 rounded-md bg-brand-accent px-5 py-2.5 text-(length:--font-size-body-sm) font-medium text-brand-accent-text hover:opacity-90 transition-opacity"
          >
            Play against a bot →
          </Link>
          <p className="mt-2 text-(length:--font-size-caption) text-text-tertiary">
            8 strategies to discover. One guess per run.
          </p>
        </div>

        <div>
          <p className="text-(length:--font-size-label) text-text-secondary mb-3 uppercase tracking-widest">
            Play mode
          </p>
          <Link
            href="/student/sessions"
            className="inline-flex items-center gap-2 rounded-md border border-border-default px-5 py-2.5 text-(length:--font-size-body-sm) text-text-secondary hover:text-text-primary transition-colors"
          >
            View sessions →
          </Link>
          <p className="mt-2 text-(length:--font-size-caption) text-text-tertiary">
            Live games assigned by your instructor.
          </p>
        </div>
      </div>
    </div>
  );
}
