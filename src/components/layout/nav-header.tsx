import { APP_NAME } from "@/config/branding";
import { ThemeToggle } from "./theme-toggle";

interface NavHeaderProps {
  userName: string;
  role: "admin" | "instructor" | "student";
}

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  instructor: "Instructor",
  student: "Student",
};

export function NavHeader({ userName, role }: NavHeaderProps) {
  return (
    <header
      style={{ borderBottomWidth: "0.5px" }}
      className="border-b border-border-subtle bg-surface"
    >
      <div className="max-w-[var(--width-wide)] mx-auto px-8 h-14 flex items-center justify-between">
        <span
          className="text-[length:var(--font-size-heading)] font-medium tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {APP_NAME}
        </span>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[length:var(--font-size-body-sm)] font-medium leading-none">
              {userName}
            </p>
            <p className="text-[length:var(--font-size-caption)] text-text-secondary mt-0.5">
              {ROLE_LABELS[role]}
            </p>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
