import { notFound } from "next/navigation";
import { DevToolsForm } from "./dev-tools-form";

export default function DevToolsPage() {
  if (process.env.ENABLE_DEV_TOOLS !== "true") {
    notFound();
  }

  return (
    <div className="page-enter max-w-[var(--width-narrow)] space-y-8">
      <div>
        <p className="text-[length:var(--font-size-label)] text-text-secondary mb-3 uppercase tracking-widest">
          Developer tools
        </p>
        <h1
          className="text-[length:var(--font-size-display-lg)] font-medium tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Quick-add users
        </h1>
        <p className="text-[length:var(--font-size-body)] text-text-secondary mt-2">
          Create user accounts for testing. Not available in production.
        </p>
      </div>
      <DevToolsForm />
    </div>
  );
}
