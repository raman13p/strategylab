"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Step = "email" | "code";
type Status = "idle" | "loading" | "error";

export function SignInForm() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    const res = await fetch("/api/auth/otp/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });

    if (res.ok) {
      setStep("code");
      setStatus("idle");
    } else {
      setStatus("error");
      setErrorMessage("Something went wrong. Try again.");
    }
  }

  async function handleCodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    const res = await fetch("/api/auth/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), code: code.trim() }),
    });

    if (res.ok) {
      const { url } = await res.json();
      window.location.href = url;
    } else {
      setStatus("error");
      setErrorMessage("Invalid or expired code. Check the code and try again.");
      setCode("");
    }
  }

  if (step === "code") {
    return (
      <form onSubmit={handleCodeSubmit} className="space-y-4">
        <div
          style={{ borderWidth: "0.5px" }}
          className="rounded-md bg-brand-accent-subtle border border-border-subtle p-5 space-y-1"
        >
          <p className="text-[length:var(--font-size-body)] font-medium">
            Check your email.
          </p>
          <p className="text-[length:var(--font-size-body-sm)] text-text-secondary">
            We sent a 6-digit code to{" "}
            <span className="font-medium">{email}</span>. It expires in 5
            minutes.
          </p>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="code"
            className="text-[length:var(--font-size-body-sm)]"
          >
            Sign-in code
          </Label>
          <Input
            id="code"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            required
            autoFocus
            disabled={status === "loading"}
            className="h-11 text-center text-lg tracking-[0.3em] font-mono"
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
          disabled={status === "loading" || code.length !== 6}
        >
          {status === "loading" ? "Verifying…" : "Sign in"}
        </Button>

        <button
          type="button"
          onClick={() => { setStep("email"); setCode(""); setStatus("idle"); setErrorMessage(""); }}
          className="w-full text-[length:var(--font-size-body-sm)] text-text-secondary hover:text-text-primary transition-colors"
        >
          Use a different email
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleEmailSubmit} className="space-y-4">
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
        {status === "loading" ? "Sending…" : "Send sign-in code"}
      </Button>
    </form>
  );
}
