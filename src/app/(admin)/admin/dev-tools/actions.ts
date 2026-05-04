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

const LOWER   = "abcdefghjkmnpqrstuvwxyz";
const UPPER   = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGITS  = "23456789";
const SPECIAL = "!@#$%^&*";
const ALL     = LOWER + UPPER + DIGITS + SPECIAL;

function generatePassword(): string {
  // Guarantee at least one char from each required group, then fill to 12
  const bytes = randomBytes(16);
  const chars = [
    LOWER[bytes[0] % LOWER.length],
    UPPER[bytes[1] % UPPER.length],
    DIGITS[bytes[2] % DIGITS.length],
    SPECIAL[bytes[3] % SPECIAL.length],
    ...Array.from(bytes.slice(4, 12), (b) => ALL[b % ALL.length]),
  ];
  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomBytes(1)[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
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
