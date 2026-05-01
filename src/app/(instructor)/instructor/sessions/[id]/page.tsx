import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { notFound, redirect } from "next/navigation";
import { SessionMonitor } from "./session-monitor";
import { EnrollmentPanel } from "./enrollment-panel";
import type { PayoffMatrix } from "@/lib/scoring/practice";

interface Props { params: Promise<{ id: string }> }

export default async function InstructorSessionPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data: session } = await supabase
    .from("sessions")
    .select("id, title, status, num_rounds, round_seconds, group_size, scoring_mode, payoff_matrix, class_id, created_by, classes(name)")
    .eq("id", id)
    .single();

  if (!session || session.created_by !== user.id) notFound();

  // Fetch enrolled students for this class (service role — bypasses RLS)
  const admin = createAdminClient();
  const { data: enrollments } = await admin
    .from("enrollments")
    .select("user_id, profiles(email, full_name)")
    .eq("class_id", session.class_id);

  const enrolledStudents = (enrollments ?? []).map((e) => ({
    email: (e.profiles as { email: string; full_name: string | null } | null)?.email ?? "",
    full_name: (e.profiles as { email: string; full_name: string | null } | null)?.full_name ?? null,
  }));

  // Fetch groups with participants and current round info
  const { data: groups } = await supabase
    .from("groups")
    .select("id, group_number")
    .eq("session_id", id)
    .order("group_number");

  const groupDetails = await Promise.all(
    (groups ?? []).map(async (g) => {
      const { data: participants } = await supabase
        .from("participants")
        .select("id, anonymous_label, user_id")
        .eq("group_id", g.id);

      const { data: currentRound } = await supabase
        .from("rounds")
        .select("id, round_number, deadline_at, completed_at")
        .eq("group_id", g.id)
        .is("completed_at", null)
        .order("round_number", { ascending: false })
        .limit(1)
        .maybeSingle();

      let submittedCount = 0;
      if (currentRound) {
        const { count } = await supabase
          .from("moves")
          .select("id", { count: "exact", head: true })
          .eq("round_id", currentRound.id);
        submittedCount = count ?? 0;
      }

      const { data: completedRounds } = await supabase
        .from("rounds")
        .select("id")
        .eq("group_id", g.id)
        .not("completed_at", "is", null);

      return {
        id: g.id,
        group_number: g.group_number,
        participants: participants ?? [],
        currentRound: currentRound ?? null,
        submittedCount,
        completedRounds: completedRounds?.length ?? 0,
      };
    })
  );

  return (
    <div className="page-enter space-y-8">
      <div>
        <p className="text-label text-text-tertiary uppercase tracking-widest mb-1">
          {(session.classes as { name: string } | null)?.name ?? "Session"}
        </p>
        <h1 className="font-display text-heading text-text-primary">{session.title}</h1>
      </div>

      {(session.status === "draft" || session.status === "lobby") && (
        <EnrollmentPanel classId={session.class_id} enrolled={enrolledStudents} />
      )}

      <SessionMonitor
        sessionId={id}
        status={session.status}
        numRounds={session.num_rounds}
        roundSeconds={session.round_seconds}
        groupSize={session.group_size}
        scoringMode={session.scoring_mode}
        payoffMatrix={session.payoff_matrix as unknown as PayoffMatrix}
        initialGroups={groupDetails}
      />
    </div>
  );
}
