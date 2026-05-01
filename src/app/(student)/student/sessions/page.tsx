import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export const metadata = { title: "Sessions — StrategyLab" };

const STATUS_LABEL: Record<string, { label: string; badge: string }> = {
  draft: { label: "Not yet open", badge: "border-border-subtle text-text-tertiary" },
  lobby: { label: "Lobby open", badge: "border-[#8b6914]/30 text-[#8b6914] dark:text-[#c8a04d] bg-[#8b6914]/5" },
  active: { label: "In progress", badge: "border-[#2d4a6b]/30 text-[#2d4a6b] dark:text-[#6b8fc4] bg-[#2d4a6b]/5" },
  completed: { label: "Completed", badge: "border-border-subtle text-text-tertiary" },
  cancelled: { label: "Cancelled", badge: "border-border-subtle text-text-tertiary" },
};

export default async function StudentSessionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  // Get sessions for classes student is enrolled in, where session is not draft
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("class_id")
    .eq("user_id", user.id);

  const classIds = (enrollments ?? []).map((e) => e.class_id);

  const sessions = classIds.length
    ? await supabase
        .from("sessions")
        .select("id, title, status, num_rounds, started_at, classes(name)")
        .in("class_id", classIds)
        .neq("status", "draft")
        .neq("status", "cancelled")
        .order("created_at", { ascending: false })
        .then((r) => r.data ?? [])
    : [];

  return (
    <div className="page-enter space-y-8">
      <div>
        <p className="text-label text-text-tertiary uppercase tracking-widest mb-1">Play mode</p>
        <h1 className="font-display text-heading text-text-primary">Sessions</h1>
      </div>

      {!sessions.length ? (
        <p className="text-body text-text-secondary">
          No sessions open yet. Your instructor will share one when ready.
        </p>
      ) : (
        <div className="divide-y divide-border-subtle">
          {sessions.map((s) => {
            const cls = s.classes as { name: string } | null;
            const info = STATUS_LABEL[s.status] ?? { label: s.status, badge: "border-border-default text-text-secondary" };
            return (
              <Link
                key={s.id}
                href={`/student/sessions/${s.id}`}
                className="flex items-center justify-between py-4 hover:bg-surface-alt -mx-2 px-2 rounded transition-colors"
              >
                <div>
                  <p className="text-body-sm font-medium text-text-primary">{s.title}</p>
                  <p className="text-caption text-text-tertiary">
                    {cls?.name ?? "—"} · {s.num_rounds} rounds
                  </p>
                </div>
                <span className={`text-caption px-2 py-0.5 rounded-full border ${info.badge}`}>
                  {info.label}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
