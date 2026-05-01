"use client";

import { useState, useRef, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";

interface Props {
  userName: string;
  roleLabel: string;
}

export function UserMenu({ userName, roleLabel }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function signOut() {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    await supabase.auth.signOut();
    window.location.href = "/sign-in";
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="text-right hover:opacity-70 transition-opacity focus:outline-none"
      >
        <p className="text-[length:var(--font-size-body-sm)] font-medium leading-none text-text-primary">
          {userName}
        </p>
        <p className="text-[length:var(--font-size-caption)] text-text-secondary mt-0.5">
          {roleLabel}
        </p>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-44 rounded-md border border-border-default bg-surface shadow-md z-50 py-1">
          <div className="px-3 py-2 border-b border-border-subtle">
            <p className="text-[length:var(--font-size-body-sm)] font-medium text-text-primary truncate">
              {userName}
            </p>
            <p className="text-[length:var(--font-size-caption)] text-text-secondary">{roleLabel}</p>
          </div>
          <button
            onClick={signOut}
            className="w-full text-left px-3 py-2 text-[length:var(--font-size-body-sm)] text-text-secondary hover:text-text-primary hover:bg-surface-alt transition-colors"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
