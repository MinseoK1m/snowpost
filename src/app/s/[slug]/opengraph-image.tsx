import { createClient } from "@supabase/supabase-js";
import { renderCard, OG_SIZE } from "@/lib/og";
import { OBJECTS } from "@/lib/objects";
import { ga } from "@/lib/copy";

export const alt = "스노우볼 우체통";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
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

  const def = OBJECTS.find((o) => o.id === data?.object_id) ?? OBJECTS[0];
  const name = data?.owner_name ?? "친구";
  return renderCard({
    def,
    title: [`${name}${ga(name)}`, "너한테 듣고 싶은", "말이 있대"],
    subtitle: ["올해 못 한 말,", "여기 두고 가"],
  });
}
