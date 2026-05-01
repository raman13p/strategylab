import { APP_NAME } from "@/config/branding";
import { SignInForm } from "./sign-in-form";

export const metadata = {
  title: `Sign in — ${APP_NAME}`,
};

export default function SignInPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-[400px] space-y-8">
        <div className="text-center space-y-2">
          <h1
            className="text-[length:var(--font-size-heading)] font-medium tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {APP_NAME}
          </h1>
          <p className="text-[length:var(--font-size-body)] text-text-secondary">
            Sign in to continue
          </p>
        </div>

        <SignInForm />

        <p className="text-[length:var(--font-size-caption)] text-text-tertiary text-center">
          This is an invite-only platform. Contact your instructor for access.
        </p>
      </div>
    </main>
  );
}
