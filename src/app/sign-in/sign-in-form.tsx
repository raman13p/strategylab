"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Status = "idle" | "loading" | "sent" | "error";

export function SignInForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        shouldCreateUser: false, // invite-only: reject unknown email addresses
      },
    });

    if (error) {
      setStatus("error");
      setErrorMessage(
        "We couldn't send a link to that address. Check the email and try again."
      );
    } else {
      setStatus("sent");
    }
  }

  if (status === "sent") {
    return (
      <div
        style={{ borderWidth: "0.5px" }}
        className="rounded-md bg-brand-accent-subtle border border-border-subtle p-5 space-y-2"
      >
        <p className="text-[length:var(--font-size-body)] font-medium">
          Check your email.
        </p>
        <p className="text-[length:var(--font-size-body-sm)] text-text-secondary">
          We sent a sign-in link to{" "}
          <span className="font-medium">{email}</span>. The link expires in 60
          minutes.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label
          htmlFor="email"
          className="text-[length:var(--font-size-body-sm)]"
        >
          Email address
        </Label>
        <Input
          id="email"
          type="email"
          placeholder="you@university.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={status === "loading"}
          className="h-11"
        />
      </div>

      {status === "error" && (
        <p className="text-[length:var(--font-size-body-sm)] text-status-danger">
          {errorMessage}
        </p>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={status === "loading" || !email}
      >
        {status === "loading" ? "Sending…" : "Send sign-in link"}
      </Button>
    </form>
  );
}
