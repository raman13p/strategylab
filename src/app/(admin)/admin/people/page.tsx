import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { PeopleClient } from "./people-client";

export default async function PeoplePage() {
  const [admin, supabase] = await Promise.all([
    Promise.resolve(createAdminClient()),
    createClient(),
  ]);

  const [{ data: people }, { data: { user } }] = await Promise.all([
    admin.from("profiles").select("id, email, full_name, role, created_at").order("created_at", { ascending: false }),
    supabase.auth.getUser(),
  ]);

  return (
    <div className="page-enter space-y-8">
      <div>
        <p className="text-label text-text-tertiary uppercase tracking-widest mb-1">Admin</p>
        <h1 className="font-display text-heading text-text-primary">People</h1>
        <p className="text-body-sm text-text-secondary mt-1">
          Manage users across all roles.
        </p>
      </div>

      <PeopleClient initialPeople={people ?? []} currentUserId={user?.id ?? ""} />
    </div>
  );
}
