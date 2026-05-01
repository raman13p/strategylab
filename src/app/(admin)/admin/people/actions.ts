"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import type { Database } from "@/lib/types/database";

type UserRole = Database["public"]["Enums"]["user_role"];

function adminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

export async function changeRole(userId: string, newRole: UserRole): Promise<{ ok: boolean; message: string }> {
  const supabase = adminClient();
  const { error } = await supabase.from("profiles").update({ role: newRole }).eq("id", userId);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/admin/people");
  return { ok: true, message: "Role updated" };
}

export async function removeUser(userId: string): Promise<{ ok: boolean; message: string }> {
  const supabase = adminClient();
  // Delete auth user — Supabase cascades to profiles via ON DELETE CASCADE
  const { error } = await supabase.auth.admin.deleteUser(userId);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/admin/people");
  return { ok: true, message: "User removed" };
}

export interface AddPersonResult {
  email: string;
  ok: boolean;
  message: string;
  signInLink?: string;
}

export async function addPerson(email: string, role: UserRole): Promise<AddPersonResult> {
  const supabase = adminClient();

  // Check if profile already exists
  const { data: existing } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
  if (existing) return { email, ok: false, message: "Account already exists" };

  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    email_confirm: true,
  });

  if (authError || !authData.user) {
    return { email, ok: false, message: authError?.message ?? "Failed to create auth user" };
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .insert({ id: authData.user.id, email, role, full_name: null });

  if (profileError) {
    await supabase.auth.admin.deleteUser(authData.user.id);
    return { email, ok: false, message: `Profile creation failed: ${profileError.message}` };
  }

  const { data: linkData } = await supabase.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001"}/auth/dev-link`,
    },
  });

  revalidatePath("/admin/people");
  return {
    email,
    ok: true,
    message: "Created",
    signInLink: linkData?.properties?.action_link,
  };
}

export async function getSignInLinkForUser(email: string): Promise<AddPersonResult> {
  const supabase = adminClient();
  const { data, error } = await supabase.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001"}/auth/dev-link`,
    },
  });

  if (error || !data?.properties?.action_link) {
    return { email, ok: false, message: error?.message ?? "Could not generate link" };
  }
  return { email, ok: true, message: "Link generated", signInLink: data.properties.action_link };
}
