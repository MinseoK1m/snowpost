import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 서버 앞에 프록시(Caddy)가 있으면 request.url 은 내부 주소(localhost:3000)라서
// 바깥에서 접속한 실제 주소를 헤더에서 읽어요.
function publicOrigin(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  if (host && /^[A-Za-z0-9.-]+(:\d+)?$/.test(host)) return `${proto}://${host}`;
  return url.origin;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = publicOrigin(request);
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
