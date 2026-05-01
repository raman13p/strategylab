"use server";

import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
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
}

export async function addUsers({
  emails,
  role,
}: AddUsersArgs): Promise<AddUserResult[]> {
  if (process.env.ENABLE_DEV_TOOLS !== "true") {
    notFound();
  }

  // Service role client — bypasses RLS, needed for auth.admin.*
  // Never persist session: this runs per-request in a serverless function
  const supabase = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  const results: AddUserResult[] = [];

  for (const email of emails) {
    try {
      const { data: authData, error: authError } =
        await supabase.auth.admin.createUser({
          email,
          email_confirm: true, // already confirmed — user signs in via magic link
        });

      if (authError || !authData.user) {
        results.push({
          email,
          ok: false,
          message: authError?.message ?? "Unknown error creating auth user",
        });
        continue;
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .insert({ id: authData.user.id, email, role, full_name: null });

      if (profileError) {
        // Profile failed — clean up the orphaned auth user
        await supabase.auth.admin.deleteUser(authData.user.id);
        results.push({
          email,
          ok: false,
          message: `Profile creation failed: ${profileError.message}`,
        });
        continue;
      }

      results.push({ email, ok: true, message: "Created" });
    } catch (err) {
      results.push({
        email,
        ok: false,
        message: err instanceof Error ? err.message : "Unexpected error",
      });
    }
  }

  return results;
}
