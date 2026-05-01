import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { GameClient } from "./game-client";
import type { PayoffMatrix } from "@/lib/scoring/practice";

interface Props { params: Promise<{ id: string }> }

export default async function StudentSessionPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  // Check session exists and student's class is enrolled
  const { data: session } = await supabase
    .from("sessions")
    .select("id, title, status, num_rounds, round_seconds, scoring_mode, payoff_matrix, reveal_identities, scenario_description, scenario_label, class_id")
    .eq("id", id)
    .single();

  if (!session) notFound();
  if (session.status === "draft" || session.status === "cancelled") notFound();

  // Verify enrollment
  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("user_id")
    .eq("class_id", session.class_id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!enrollment) notFound();

  return (
    <GameClient
      sessionId={id}
      initialStatus={session.status}
      title={session.title}
      numRounds={session.num_rounds}
      roundSeconds={session.round_seconds}
      scoringMode={session.scoring_mode}
      payoffMatrix={session.payoff_matrix as unknown as PayoffMatrix}
      scenarioLabel={session.scenario_label}
      scenarioDescription={session.scenario_description}
    />
  );
}
