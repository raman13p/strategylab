import { NextRequest, NextResponse } from "next/server";

type EmailActionType =
  | "signup"
  | "magiclink"
  | "recovery"
  | "email_change_current"
  | "email_change_new"
  | "invite";

interface HookPayload {
  user: { id: string; email: string };
  email_data: {
    token: string;
    token_hash: string;
    redirect_to: string;
    email_action_type: EmailActionType;
    site_url: string;
    token_new?: string;
    token_hash_new?: string;
  };
}

export async function POST(req: NextRequest) {
  const hookSecret = process.env.AUTH_HOOK_SECRET;
  if (hookSecret) {
    const auth = req.headers.get("authorization") ?? "";
    if (!auth.startsWith("Bearer ") || auth.slice(7) !== hookSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const payload = (await req.json()) as HookPayload;
  const { email_action_type, token_hash, redirect_to } = payload.email_data;
  const userEmail = payload.user.email;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  const confirmationUrl =
    `${supabaseUrl}/auth/v1/verify?token=${token_hash}` +
    `&type=${email_action_type}` +
    `&redirect_to=${encodeURIComponent(redirect_to)}`;

  let subject: string;
  let html: string;

  switch (email_action_type) {
    case "magiclink":
      subject = "Sign in to StrategyLab";
      html = `<h2>Sign in to StrategyLab</h2>
<p>Click the link below to sign in to your account.</p>
<p><a href="${confirmationUrl}" style="background:#2d4a3e;color:#faf8f3;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;font-weight:500;">Sign in to StrategyLab</a></p>
<p style="color:#6b6862;font-size:14px;">This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>`;
      break;
    case "recovery":
      subject = "Reset your StrategyLab password";
      html = `<h2>Reset your password</h2><p><a href="${confirmationUrl}">Reset password</a></p>`;
      break;
    case "invite":
      subject = "You've been invited to StrategyLab";
      html = `<h2>You've been invited to StrategyLab</h2>
<p>Click the link below to accept your invitation and set up your account.</p>
<p><a href="${confirmationUrl}" style="background:#2d4a3e;color:#faf8f3;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;font-weight:500;">Accept invitation</a></p>`;
      break;
    default:
      subject = "StrategyLab — action required";
      html = `<p><a href="${confirmationUrl}">Click here to continue</a></p>`;
  }

  const resendRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "StrategyLab <onboarding@resend.dev>",
      to: [userEmail],
      subject,
      html,
    }),
  });

  if (!resendRes.ok) {
    const err = await resendRes.json();
    console.error("[send-email hook] Resend error:", err);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
