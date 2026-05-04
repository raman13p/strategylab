import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHmac } from "crypto";

function windowId() {
  return Math.floor(Date.now() / 1000 / 300);
}

function generateCode(email: string, window: number): string {
  const hmac = createHmac("sha256", process.env.OTP_SECRET!);
  hmac.update(`${email}:${window}`);
  const num = parseInt(hmac.digest("hex").slice(0, 8), 16);
  return String(num % 1_000_000).padStart(6, "0");
}

function isValidCode(email: string, code: string): boolean {
  const w = windowId();
  // Accept current window and the previous one (handles boundary sends)
  return generateCode(email, w) === code || generateCode(email, w - 1) === code;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = (body.email ?? "").trim().toLowerCase();
  const code = (body.code ?? "").trim();

  if (!email || !code) {
    return NextResponse.json({ error: "Email and code required" }, { status: 400 });
  }

  if (!isValidCode(email, code)) {
    return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });
  }

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  const origin = new URL(req.url).origin;
  const { data, error } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: { redirectTo: `${origin}/auth/callback` },
  });

  if (error || !data?.properties?.action_link) {
    console.error("[otp/verify] generateLink error:", error);
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }

  return NextResponse.json({ url: data.properties.action_link });
}
