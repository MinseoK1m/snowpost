import { createClient } from "@/lib/supabase/server";
import { renderKeepsake } from "@/lib/keepsake";
import { OBJECTS } from "@/lib/objects";

// 주인만, 자기 우체통의 편지 하나를 소장용 이미지로 받을 수 있어요.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Bad request", { status: 400 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { data: globe } = await supabase
    .from("snowglobes")
    .select("id, owner_id, object_id")
    .eq("slug", slug)
    .maybeSingle();
  if (!globe || globe.owner_id !== user.id) return new Response("Forbidden", { status: 403 });

  const { data: letter } = await supabase
    .from("letters")
    .select("sender_name, body, photo_path, created_at")
    .eq("id", id)
    .eq("globe_id", globe.id)
    .maybeSingle();
  if (!letter) return new Response("Not found", { status: 404 });

  let photoUrl: string | null = null;
  if (letter.photo_path) {
    const { data } = await supabase.storage
      .from("letter-photos")
      .createSignedUrl(letter.photo_path, 300);
    photoUrl = data?.signedUrl ?? null;
  }

  const def = OBJECTS.find((o) => o.id === globe.object_id) ?? OBJECTS[0];
  const dateText = new Date(letter.created_at).toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Seoul",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(letter.created_at));
  const pick = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const stampText = `'${pick("year")} ${pick("month")} ${pick("day")}`;

  const res = await renderKeepsake({
    body: letter.body,
    sender: letter.sender_name,
    dateText,
    stampText,
    photoUrl,
    palette: def.palette,
  });
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
