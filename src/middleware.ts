import { NextResponse, type NextRequest } from "next/server";
import { createMiddlewareClient } from "@/lib/supabase/middleware";

const PUBLIC_ROUTES = ["/sign-in", "/auth/callback", "/api/health"];

const ROLE_HOME: Record<string, string> = {
  admin: "/admin",
  instructor: "/instructor",
  student: "/student",
};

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
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      const home = profile?.role ? (ROLE_HOME[profile.role] ?? "/sign-in") : "/sign-in";
      return NextResponse.redirect(new URL(home, request.url));
    }
    return response;
  }

  // No session → sign-in
  if (!user) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // Fetch role for route-group guard
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile) {
    // Auth user with no profile row — sign out and redirect
    await supabase.auth.signOut();
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const role = profile.role as string;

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
