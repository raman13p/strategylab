import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export const metadata = { title: "Sessions — StrategyLab" };

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  lobby: "Lobby open",
  active: "Active",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default async function SessionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data: sessions } = await supabase
    .from("sessions")
    .select("id, title, status, num_rounds, created_at, classes(name)")
    .eq("created_by", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="page-enter space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-label text-text-tertiary uppercase tracking-widest mb-1">Play mode</p>
          <h1 className="font-display text-heading text-text-primary">Sessions</h1>
        </div>
        <Link
          href="/instructor/sessions/new"
          className="rounded-md bg-brand-accent px-4 py-2 text-body-sm font-medium text-brand-accent-text hover:opacity-90 transition-opacity"
        >
          New session
        </Link>
      </div>

      {!sessions?.length ? (
        <p className="text-body text-text-secondary">
          No sessions yet.{" "}
          <Link href="/instructor/sessions/new" className="text-brand-accent hover:underline">
            Create your first session.
          </Link>
        </p>
      ) : (
        <div className="divide-y divide-border-subtle">
          {sessions.map((s) => {
            const cls = s.classes as { name: string } | null;
            return (
              <Link
                key={s.id}
                href={`/instructor/sessions/${s.id}`}
                className="flex items-center justify-between py-4 hover:bg-surface-alt -mx-2 px-2 rounded transition-colors"
              >
                <div>
                  <p className="text-body-sm font-medium text-text-primary">{s.title}</p>
                  <p className="text-caption text-text-tertiary">
                    {cls?.name ?? "—"} · {s.num_rounds} rounds
                  </p>
                </div>
                <span
                  className={[
                    "text-caption px-2 py-0.5 rounded-full border",
                    s.status === "active"
                      ? "border-[#2d4a6b]/30 text-[#2d4a6b] bg-[#2d4a6b]/5 dark:text-[#6b8fc4]"
                      : s.status === "completed"
                      ? "border-border-subtle text-text-tertiary"
                      : "border-border-default text-text-secondary",
                  ].join(" ")}
                >
                  {STATUS_LABEL[s.status] ?? s.status}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
