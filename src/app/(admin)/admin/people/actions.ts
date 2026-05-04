"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { randomBytes } from "crypto";
import type { Database } from "@/lib/types/database";

type UserRole = Database["public"]["Enums"]["user_role"];

function adminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

const LOWER   = "abcdefghjkmnpqrstuvwxyz";
const UPPER   = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGITS  = "23456789";
const SPECIAL = "!@#$%^&*";
const ALL     = LOWER + UPPER + DIGITS + SPECIAL;

function generatePassword(): string {
  const bytes = randomBytes(16);
  const chars = [
    LOWER[bytes[0] % LOWER.length],
    UPPER[bytes[1] % UPPER.length],
    DIGITS[bytes[2] % DIGITS.length],
    SPECIAL[bytes[3] % SPECIAL.length],
    ...Array.from(bytes.slice(4, 12), (b) => ALL[b % ALL.length]),
  ];
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomBytes(1)[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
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
  const { error } = await supabase.auth.admin.deleteUser(userId);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/admin/people");
  return { ok: true, message: "User removed" };
}

export interface AddPersonResult {
  email: string;
  ok: boolean;
  message: string;
  tempPassword?: string;
}

export async function addPerson(email: string, role: UserRole): Promise<AddPersonResult> {
  const supabase = adminClient();

  const { data: existing } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
  if (existing) return { email, ok: false, message: "Account already exists" };

  const tempPassword = generatePassword();

  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password: tempPassword,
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

  revalidatePath("/admin/people");
  return { email, ok: true, message: "Created", tempPassword };
}

export async function resetPassword(userId: string): Promise<{ ok: boolean; message: string; tempPassword?: string }> {
  const supabase = adminClient();
  const tempPassword = generatePassword();
  const { error } = await supabase.auth.admin.updateUserById(userId, { password: tempPassword });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "Password reset", tempPassword };
}
