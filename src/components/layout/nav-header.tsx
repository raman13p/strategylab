import { APP_NAME } from "@/config/branding";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

interface NavHeaderProps {
  userName: string;
  role: "admin" | "instructor" | "student";
}

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  instructor: "Instructor",
  student: "Student",
};

const ROLE_HOME: Record<string, string> = {
  admin: "/admin",
  instructor: "/instructor",
  student: "/student",
};

export function NavHeader({ userName, role }: NavHeaderProps) {
  return (
    <header
      style={{ borderBottomWidth: "0.5px" }}
      className="border-b border-border-subtle bg-surface"
    >
      <div className="max-w-(--width-wide) mx-auto px-8 h-14 flex items-center justify-between">
        <a
          href={ROLE_HOME[role] ?? "/"}
          className="text-(length:--font-size-heading) font-medium tracking-tight hover:opacity-70 transition-opacity"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {APP_NAME}
        </a>

        <div className="flex items-center gap-4">
          <UserMenu userName={userName} roleLabel={ROLE_LABELS[role]} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
