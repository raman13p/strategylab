import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NavHeader } from "@/components/layout/nav-header";

export default async function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");

  const { data: profile } = await createAdminClient()
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "instructor") redirect("/sign-in");

  return (
    <div className="min-h-screen bg-canvas">
      <NavHeader
        userName={profile.full_name ?? user.email ?? "Instructor"}
        role="instructor"
      />
      <main className="max-w-(--width-wide) mx-auto px-8 py-12">
        {children}
      </main>
    </div>
  );
}
