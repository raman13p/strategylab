import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHmac } from "crypto";
import type { Database } from "@/lib/types/database";

function windowId() {
  return Math.floor(Date.now() / 1000 / 300); // 5-minute windows
}

function generateCode(email: string, window: number): string {
  const hmac = createHmac("sha256", process.env.OTP_SECRET!);
  hmac.update(`${email}:${window}`);
  const num = parseInt(hmac.digest("hex").slice(0, 8), 16);
  return String(num % 1_000_000).padStart(6, "0");
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = (body.email ?? "").trim().toLowerCase();
  if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

  const admin = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  const { data: profile } = await admin
    .from("profiles")
    .select("id")
    .eq("email", email)
    .single();

  // Always return { sent: true } — don't reveal whether email exists
  if (!profile) return NextResponse.json({ sent: true });

  const code = generateCode(email, windowId());

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "StrategyLab <onboarding@resend.dev>",
      to: [email],
      subject: "Your StrategyLab sign-in code",
      html: `<div style="font-family:sans-serif;max-width:400px;margin:0 auto">
<h2 style="font-size:20px;font-weight:600;margin-bottom:8px">Your sign-in code</h2>
<p style="color:#6b6862;margin-bottom:24px">Enter this code on the StrategyLab sign-in page.</p>
<div style="font-size:36px;font-weight:700;letter-spacing:10px;font-family:monospace;background:#f5f2e9;padding:20px;border-radius:8px;text-align:center">${code}</div>
<p style="color:#9a978f;font-size:13px;margin-top:16px">Expires in 5 minutes. If you didn't request this, ignore this email.</p>
</div>`,
    }),
  });

  return NextResponse.json({ sent: true });
}
