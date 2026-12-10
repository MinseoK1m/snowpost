import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // 내부 경로만 허용해요 (외부 주소로 보내는 장난 방지)
  const nextParam = searchParams.get("next") ?? "/create";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/create";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/?login=failed`);
}
