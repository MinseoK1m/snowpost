import { createClient } from "@supabase/supabase-js";
import { renderStory } from "@/lib/og";
import { OBJECTS } from "@/lib/objects";
import { ga } from "@/lib/copy";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  // 로그인 정보가 필요 없는 공개 정보만 읽어요
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
  const { data } = await supabase
    .from("snowglobes")
    .select("owner_name, object_id")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return new Response("Not found", { status: 404 });

  const def = OBJECTS.find((o) => o.id === data.object_id) ?? OBJECTS[0];
  const name = data.owner_name;
  const host = request.headers.get("x-forwarded-host") ?? new URL(request.url).host;
  const shownHost = /^[a-z0-9.-]+$/i.test(host) && !host.startsWith("localhost") ? host : "nooklet.kr";

  const res = await renderStory({
    def,
    name,
    lines: [`${name}${ga(name)}`, "너한테 듣고 싶은", "말이 있대"],
    url: `${shownHost}/s/${slug}`,
  });
  res.headers.set("Cache-Control", "public, max-age=300");
  return res;
}
