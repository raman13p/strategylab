import { APP_NAME } from "@/config/branding";
import { SignInForm } from "./sign-in-form";

export const metadata = {
  title: `Sign in — ${APP_NAME}`,
};

interface Props {
  searchParams: Promise<{ error?: string }>;
}

export default async function SignInPage({ searchParams }: Props) {
  const { error } = await searchParams;

  return (
    <main className="min-h-screen flex items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-[400px] space-y-8">
        <div className="text-center space-y-2">
          <h1
            className="text-(length:--font-size-heading) font-medium tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {APP_NAME}
          </h1>
          <p className="text-(length:--font-size-body) text-text-secondary">
            Sign in to continue
          </p>
        </div>

        {error === "link_expired" && (
          <div className="rounded-md border border-[#8b6914]/30 bg-[#8b6914]/5 px-4 py-3">
            <p className="text-(length:--font-size-body-sm) text-[#8b6914] dark:text-[#c8a04d]">
              That link has expired. Request a new one below.
            </p>
          </div>
        )}

        {error === "auth_failed" && (
          <div className="rounded-md border border-[#8b2d2d]/30 bg-[#8b2d2d]/5 px-4 py-3">
            <p className="text-(length:--font-size-body-sm) text-[#8b2d2d] dark:text-[#c46b6b]">
              Sign-in failed. Try requesting a new link.
            </p>
          </div>
        )}

        {error === "no_profile" && (
          <div className="rounded-md border border-[#8b2d2d]/30 bg-[#8b2d2d]/5 px-4 py-3">
            <p className="text-(length:--font-size-body-sm) text-[#8b2d2d] dark:text-[#c46b6b]">
              Your account exists but has no profile record. Contact the administrator.
            </p>
          </div>
        )}

        <SignInForm />

        <p className="text-(length:--font-size-caption) text-text-tertiary text-center">
          This is an invite-only platform. Contact your instructor for access.
        </p>
      </div>
    </main>
  );
}
