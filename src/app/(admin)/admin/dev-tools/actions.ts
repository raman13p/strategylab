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
  signInLink?: string;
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

export async function addUsers({
  emails,
  role,
}: AddUsersArgs): Promise<AddUserResult[]> {
  gate();
  const supabase = adminClient();
  const results: AddUserResult[] = [];

  for (const email of emails) {
    try {
      const { data: authData, error: authError } =
        await supabase.auth.admin.createUser({
          email,
          email_confirm: true,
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
        await supabase.auth.admin.deleteUser(authData.user.id);
        results.push({
          email,
          ok: false,
          message: `Profile creation failed: ${profileError.message}`,
        });
        continue;
      }

      // Generate a sign-in link immediately so the admin can hand it to the user
      // without needing email delivery
      const { data: linkData } = await supabase.auth.admin.generateLink({
        type: "magiclink",
        email,
        options: {
          redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001"}/auth/dev-link`,
        },
      });

      results.push({
        email,
        ok: true,
        message: "Created",
        signInLink: linkData?.properties?.action_link,
      });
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

export async function getSignInLink(email: string): Promise<AddUserResult> {
  gate();
  const supabase = adminClient();

  const { data, error } = await supabase.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001"}/auth/dev-link`,
    },
  });

  if (error || !data?.properties?.action_link) {
    return {
      email,
      ok: false,
      message: error?.message ?? "Could not generate link — check the email exists",
    };
  }

  return { email, ok: true, message: "Link generated", signInLink: data.properties.action_link };
}
