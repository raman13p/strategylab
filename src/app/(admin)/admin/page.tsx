export default function AdminDashboard() {
  const metrics = ["Users", "Classes", "Active sessions"];

  return (
    <div className="page-enter space-y-12">
      <div>
        <p className="text-[length:var(--font-size-label)] text-text-secondary mb-3 uppercase tracking-widest">
          Platform overview
        </p>
        <h1
          className="text-[length:var(--font-size-display-lg)] font-medium tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Admin dashboard
        </h1>
        <p className="text-[length:var(--font-size-body)] text-text-secondary mt-2">
          User management and platform configuration.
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <a
          href="/admin/people"
          style={{ borderWidth: "0.5px" }}
          className="block border border-border-default rounded-md p-5 bg-surface hover:bg-surface-alt transition-colors"
        >
          <p className="text-[length:var(--font-size-label)] text-text-secondary uppercase tracking-widest mb-1">
            Manage
          </p>
          <p className="text-[length:var(--font-size-body)] text-text-primary font-medium">People</p>
          <p className="text-[length:var(--font-size-body-sm)] text-text-tertiary mt-1">
            Add, remove, and change roles for students, instructors, and admins.
          </p>
        </a>

        {process.env.ENABLE_DEV_TOOLS === "true" && (
          <a
            href="/admin/dev-tools"
            style={{ borderWidth: "0.5px" }}
            className="block border border-border-subtle rounded-md p-5 bg-surface-alt hover:bg-surface transition-colors"
          >
            <p className="text-[length:var(--font-size-label)] text-text-secondary uppercase tracking-widest mb-1">
              Developer
            </p>
            <p className="text-[length:var(--font-size-body)] text-text-primary font-medium">Dev tools</p>
            <p className="text-[length:var(--font-size-body-sm)] text-text-tertiary mt-1">
              Quick-add tool for test accounts.
            </p>
          </a>
        )}
      </div>
    </div>
  );
}
