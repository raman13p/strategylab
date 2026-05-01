import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { MoveChoice } from "@/lib/types/session";

interface RouteParams { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: RouteParams) {
  const { id: sessionId } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const choice = body?.choice as MoveChoice | undefined;
  if (choice !== "cooperate" && choice !== "compete") {
    return NextResponse.json({ error: "Invalid choice" }, { status: 400 });
  }

  // Find participant
  const { data: participant } = await supabase
    .from("participants")
    .select("id, group_id")
    .eq("user_id", user.id)
    .filter("group_id", "in", `(select id from groups where session_id = '${sessionId}')`)
    .maybeSingle();

  if (!participant) {
    return NextResponse.json({ error: "Not a participant in this session" }, { status: 403 });
  }

  // Find current open round
  const { data: round } = await supabase
    .from("rounds")
    .select("id, deadline_at, completed_at")
    .eq("session_id", sessionId)
    .eq("group_id", participant.group_id)
    .is("completed_at", null)
    .order("round_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!round) return NextResponse.json({ error: "No active round" }, { status: 409 });
  if (round.completed_at) return NextResponse.json({ error: "Round already closed" }, { status: 409 });

  // Idempotent upsert — second submission overwrites if round still open
  const { error } = await supabase
    .from("moves")
    .upsert(
      {
        round_id: round.id,
        participant_id: participant.id,
        choice,
        was_timeout: false,
        submitted_at: new Date().toISOString(),
      },
      { onConflict: "round_id,participant_id" }
    );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
