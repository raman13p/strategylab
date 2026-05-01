"use client";

import { useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";

const ROLE_HOME: Record<string, string> = {
  admin: "/admin",
  instructor: "/instructor",
  student: "/student",
};

export default function DevLinkPage() {
  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    async function handleAuth() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const errorCode = params.get("error_code");

      if (errorCode) {
        const label = errorCode === "otp_expired" ? "link_expired" : "auth_failed";
        window.location.href = `/sign-in?error=${label}`;
        return;
      }

      let user = null;

      if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) user = data.user;
      }

      if (!user) {
        // Implicit flow fallback: Supabase may send tokens in the hash fragment
        const hash = new URLSearchParams(window.location.hash.slice(1));
        const accessToken = hash.get("access_token");
        const refreshToken = hash.get("refresh_token");
        if (accessToken && refreshToken) {
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (!error) user = data.user;
        }
      }

      if (!user) {
        window.location.href = "/sign-in?error=auth_failed";
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      // Full page navigation — ensures session cookies are in the next request
      // before the server middleware and layouts check authentication
      window.location.href = ROLE_HOME[profile?.role ?? ""] ?? "/sign-in";
    }

    handleAuth();
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center bg-canvas">
      <p className="text-(length:--font-size-body) text-text-secondary">Signing in…</p>
    </main>
  );
}
