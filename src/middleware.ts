import { NextResponse, type NextRequest } from "next/server";
import { createMiddlewareClient } from "@/lib/supabase/middleware";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/lib/types/database";

const PUBLIC_ROUTES = ["/sign-in", "/auth/callback", "/auth/dev-link", "/api/health", "/api/auth/send-email"];

const ROLE_HOME: Record<string, string> = {
  admin: "/admin",
  instructor: "/instructor",
  student: "/student",
};

async function getProfileRole(userId: string): Promise<string | null> {
  // Service role client — bypasses RLS, Edge-safe via @supabase/ssr
  const admin = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );
  const { data } = await admin
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();
  return data?.role ?? null;
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });
  const supabase = createMiddlewareClient(request, response);

  // Always use getUser() — getSession() doesn't verify the JWT server-side
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // Allow public routes through
  if (PUBLIC_ROUTES.some((r) => pathname.startsWith(r))) {
    // Authenticated user hitting /sign-in → redirect to their dashboard
    if (user && pathname === "/sign-in") {
      const role = await getProfileRole(user.id);
      const home = role ? (ROLE_HOME[role] ?? "/sign-in") : "/sign-in";
      return NextResponse.redirect(new URL(home, request.url));
    }
    return response;
  }

  // No session → sign-in
  if (!user) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // Fetch role for route-group guard (service role bypasses RLS for reliability)
  const role = await getProfileRole(user.id);

  if (!role) {
    // Auth user with no profile row — sign out and redirect
    await supabase.auth.signOut();
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (pathname.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(
      new URL(ROLE_HOME[role] ?? "/sign-in", request.url)
    );
  }
  if (pathname.startsWith("/instructor") && role !== "instructor") {
    return NextResponse.redirect(
      new URL(ROLE_HOME[role] ?? "/sign-in", request.url)
    );
  }
  if (pathname.startsWith("/student") && role !== "student") {
    return NextResponse.redirect(
      new URL(ROLE_HOME[role] ?? "/sign-in", request.url)
    );
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
