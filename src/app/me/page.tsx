import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OBJECTS } from "@/lib/objects";
import MyLetters, { type SentLetter } from "./MyLetters";

export const metadata = { title: "마이페이지 · 소복소복 눈꽃 우체국" };

export default async function MePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: globe } = await supabase
    .from("snowglobes")
    .select("slug, owner_name, object_id")
    .eq("owner_id", user.id)
    .maybeSingle();

  let total = 0;
  if (globe) {
    const { data: count } = await supabase.rpc("letter_count", { p_slug: globe.slug });
    total = typeof count === "number" ? count : 0;
  }

  const def = OBJECTS.find((o) => o.id === globe?.object_id) ?? OBJECTS[0];
  const { palette } = def;

  const { data: sentRaw } = await supabase.rpc("my_sent_letters");
  const sent = (sentRaw ?? []) as Array<{
    id: string;
    sender_name: string;
    body: string;
    photo_path: string | null;
    created_at: string;
    owner_name: string;
    slug: string;
    object_id: string;
  }>;

  // 내가 올린 사진은 비공개 저장소라서 1시간짜리 임시 주소를 만들어줘요
  const paths = sent.map((l) => l.photo_path).filter((p): p is string => !!p);
  const urlByPath = new Map<string, string>();
  if (paths.length > 0) {
    const { data: signed } = await supabase.storage
      .from("letter-photos")
      .createSignedUrls(paths, 3600);
    for (const s of signed ?? []) {
      if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);
    }
  }

  const letters: SentLetter[] = sent.map((l) => ({
    id: l.id,
    sender_name: l.sender_name,
    body: l.body,
    photoUrl: l.photo_path ? (urlByPath.get(l.photo_path) ?? null) : null,
    photoPath: l.photo_path,
    createdAt: l.created_at,
    toName: l.owner_name,
    toSlug: l.slug,
  }));

  return (
    <main
      className="min-h-screen overflow-x-hidden px-5 pb-16 pt-8"
      style={{ background: palette.page, color: palette.ink }}
    >
      <div className="mx-auto max-w-md">
        <div className="flex items-center justify-between text-sm opacity-70">
          <Link href="/">소복소복 눈꽃 우체국</Link>
        </div>
        <h1 className="font-display mt-4 text-3xl">마이페이지</h1>

        <section className="mt-6 rounded-3xl bg-white/80 p-5 text-[#222] shadow-sm">
          <p className="font-display text-xl">내 스노우볼</p>
          {globe ? (
            <>
              <p className="mt-2 text-sm text-[#555]">
                {globe.owner_name}의 우체통 · 편지 {total}통
              </p>
              <Link
                href={`/s/${globe.slug}`}
                className="mt-4 block w-full rounded-2xl py-3 text-center text-base font-bold text-white shadow-sm transition active:scale-[0.98]"
                style={{ background: palette.accent }}
              >
                내 스노우볼 보러가기
              </Link>
            </>
          ) : (
            <>
              <p className="mt-2 text-sm text-[#555]">아직 스노우볼이 없어요.</p>
              <Link
                href="/create"
                className="mt-4 block w-full rounded-2xl py-3 text-center text-base font-bold text-white shadow-sm transition active:scale-[0.98]"
                style={{ background: palette.accent }}
              >
                스노우볼 만들기
              </Link>
            </>
          )}
        </section>

        <section className="mt-8">
          <h2 className="font-display text-xl">내가 남긴 편지</h2>
          <MyLetters letters={letters} accent={palette.accent} />
        </section>
      </div>
    </main>
  );
}
