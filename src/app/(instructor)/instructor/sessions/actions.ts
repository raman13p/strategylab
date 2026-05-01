"use server";

import { createClient } from "@/lib/supabase/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/types/database";
import { redirect } from "next/navigation";
import { DEFAULT_GAME_CONFIG } from "@/config/game";

function getServiceClient() {
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} }, auth: { persistSession: false, autoRefreshToken: false } }
  );
}

export async function createSession(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const classId = formData.get("class_id") as string;
  const title = (formData.get("title") as string)?.trim();
  const numRounds = Math.max(5, Math.min(30, Number(formData.get("num_rounds")) || DEFAULT_GAME_CONFIG.numRounds));
  const roundSeconds = Math.max(15, Math.min(90, Number(formData.get("round_seconds")) || DEFAULT_GAME_CONFIG.roundSeconds));
  const groupSize = Math.max(3, Math.min(6, Number(formData.get("group_size")) || DEFAULT_GAME_CONFIG.groupSize));
  const scoringMode = (formData.get("scoring_mode") as string) === "pooled" ? "pooled" : "pairwise";
  const scenarioLabel = (formData.get("scenario_label") as string) || null;
  const scenarioDescription = (formData.get("scenario_description") as string)?.trim() || null;

  if (!classId || !title) throw new Error("class_id and title are required");

  const { data: session, error } = await supabase
    .from("sessions")
    .insert({
      class_id: classId,
      created_by: user.id,
      title,
      mode: "play",
      status: "draft",
      num_rounds: numRounds,
      round_seconds: roundSeconds,
      group_size: groupSize,
      scoring_mode: scoringMode,
      scenario_label: scenarioLabel,
      scenario_description: scenarioDescription,
      payoff_matrix: DEFAULT_GAME_CONFIG.payoffMatrix as unknown as import("@/lib/types/database").Json,
    })
    .select("id")
    .single();

  if (error || !session) throw new Error("Failed to create session");
  redirect(`/instructor/sessions/${session.id}`);
}

export async function openLobby(sessionId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  await supabase
    .from("sessions")
    .update({ status: "lobby" })
    .eq("id", sessionId)
    .eq("created_by", user.id);
}

export async function startSession(sessionId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const svc = getServiceClient();

  // Fetch session
  const { data: session } = await svc
    .from("sessions")
    .select("class_id, group_size, num_rounds, round_seconds, status")
    .eq("id", sessionId)
    .single();

  if (!session) throw new Error("Session not found");
  if (session.status !== "lobby" && session.status !== "draft") throw new Error("Session not in correct state");

  // Get enrolled students
  const { data: enrollments } = await svc
    .from("enrollments")
    .select("user_id")
    .eq("class_id", session.class_id);

  const students = (enrollments ?? []).map((e) => e.user_id);
  if (!students.length) throw new Error("No enrolled students");

  const groupSize = session.group_size;
  const LABELS = ["A", "B", "C", "D", "E", "F"];

  const now = new Date();
  const deadline = new Date(now.getTime() + session.round_seconds * 1000);

  // Create groups and participants
  for (let g = 0; g < Math.ceil(students.length / groupSize); g++) {
    const { data: group, error: groupErr } = await svc
      .from("groups")
      .insert({ session_id: sessionId, group_number: g + 1 })
      .select("id")
      .single();

    if (groupErr || !group) throw new Error("Failed to create group");

    const groupStudents = students.slice(g * groupSize, (g + 1) * groupSize);
    await svc.from("participants").insert(
      groupStudents.map((userId, i) => ({
        group_id: group.id,
        user_id: userId,
        anonymous_label: `Player ${LABELS[i] ?? i + 1}`,
      }))
    );

    // Create round 1
    await svc.from("rounds").insert({
      session_id: sessionId,
      group_id: group.id,
      round_number: 1,
      deadline_at: deadline.toISOString(),
    });
  }

  await svc
    .from("sessions")
    .update({ status: "active", started_at: now.toISOString() })
    .eq("id", sessionId);
}

export async function enrollStudents(classId: string, emails: string[]): Promise<{ email: string; ok: boolean; message: string }[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const svc = getServiceClient();

  // Verify instructor owns this class
  const { data: cls } = await svc.from("classes").select("id").eq("id", classId).eq("instructor_id", user.id).single();
  if (!cls) throw new Error("Class not found");

  const results: { email: string; ok: boolean; message: string }[] = [];

  for (const email of emails) {
    const { data: profile } = await svc.from("profiles").select("id, role").eq("email", email).single();
    if (!profile) { results.push({ email, ok: false, message: "No account found" }); continue; }
    if (profile.role !== "student") { results.push({ email, ok: false, message: "Not a student account" }); continue; }

    const { error } = await svc.from("enrollments").insert({ class_id: classId, user_id: profile.id }).select().single();
    if (error) {
      results.push({ email, ok: false, message: error.code === "23505" ? "Already enrolled" : error.message });
    } else {
      results.push({ email, ok: true, message: "Enrolled" });
    }
  }

  return results;
}

export async function createClass(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const name = (formData.get("name") as string)?.trim();
  const semester = (formData.get("semester") as string)?.trim() || null;
  if (!name) throw new Error("Class name required");

  const { error } = await supabase
    .from("classes")
    .insert({ instructor_id: user.id, name, semester });

  if (error) throw new Error("Failed to create class");
  redirect("/instructor/sessions/new");
}
