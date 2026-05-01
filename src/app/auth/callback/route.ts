import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";

const ROLE_HOME: Record<string, string> = {
  admin: "/admin",
  instructor: "/instructor",
  student: "/student",
};

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  // Supabase sends error params when the link is invalid/expired (PKCE flow)
  const errorCode = searchParams.get("error_code");
  if (errorCode) {
    const label = errorCode === "otp_expired" ? "link_expired" : "auth_failed";
    return NextResponse.redirect(new URL(`/sign-in?error=${label}`, origin));
  }

  if (code) {
    // We build a temporary response just so exchangeCodeForSession can write
    // session cookies onto a real response object (not next/headers, which
    // doesn't propagate to a redirect response).
    const tempResponse = new NextResponse();

    const supabase = createServerClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              tempResponse.cookies.set(name, value, options);
            });
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        // Service role — identity verified above, bypasses RLS for reliability
        const admin = createAdminClient<Database>(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.SUPABASE_SERVICE_ROLE_KEY!,
          { auth: { autoRefreshToken: false, persistSession: false } }
        );
        const { data: profile } = await admin
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (!profile) {
          await supabase.auth.signOut();
          return NextResponse.redirect(
            new URL("/sign-in?error=no_profile", origin)
          );
        }

        const destination = ROLE_HOME[profile.role] ?? "/";
        const finalResponse = NextResponse.redirect(
          new URL(destination, origin)
        );

        // Copy session cookies from the exchange onto the final redirect
        tempResponse.cookies.getAll().forEach((cookie) => {
          finalResponse.cookies.set(cookie.name, cookie.value, cookie);
        });

        return finalResponse;
      }
    }
  }

  return NextResponse.redirect(new URL("/sign-in?error=auth_failed", origin));
}
