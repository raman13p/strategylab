"use server";

import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { randomBytes } from "crypto";
import type { Database } from "@/lib/types/database";

type UserRole = Database["public"]["Enums"]["user_role"];

interface AddUsersArgs {
  emails: string[];
  role: UserRole;
}

export interface AddUserResult {
  email: string;
  ok: boolean;
  message: string;
  tempPassword?: string;
}

function adminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

function gate() {
  if (process.env.ENABLE_DEV_TOOLS !== "true") notFound();
}

// Unambiguous chars only (no 0/O/I/l/1)
const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";

function generatePassword(): string {
  const bytes = randomBytes(12);
  return Array.from(bytes, (b) => CHARS[b % CHARS.length]).join("");
}

export async function addUsers({ emails, role }: AddUsersArgs): Promise<AddUserResult[]> {
  gate();
  const supabase = adminClient();
  const results: AddUserResult[] = [];

  for (const email of emails) {
    const tempPassword = generatePassword();

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
    });

    if (authError || !authData.user) {
      results.push({ email, ok: false, message: authError?.message ?? "Failed to create auth user" });
      continue;
    }

    const { error: profileError } = await supabase
      .from("profiles")
      .insert({ id: authData.user.id, email, role, full_name: null });

    if (profileError) {
      await supabase.auth.admin.deleteUser(authData.user.id);
      results.push({ email, ok: false, message: `Profile creation failed: ${profileError.message}` });
      continue;
    }

    results.push({ email, ok: true, message: "Created", tempPassword });
  }

  return results;
}

export async function resetPassword(userId: string): Promise<{ ok: boolean; message: string; tempPassword?: string }> {
  gate();
  const supabase = adminClient();
  const tempPassword = generatePassword();

  const { error } = await supabase.auth.admin.updateUserById(userId, { password: tempPassword });
  if (error) return { ok: false, message: error.message };

  return { ok: true, message: "Password reset", tempPassword };
}
