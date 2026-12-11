import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Snowball from "@/components/Snowball";
import { OBJECTS } from "@/lib/objects";
import { createClient } from "@/lib/supabase/server";
import LetterForm from "./LetterForm";
import ShareBox from "./ShareBox";
import { LETTER_TITLE, wantsToHear } from "@/lib/copy";
import EditDesign from "./EditDesign";
import PolaroidWall, { type WallLetter } from "./PolaroidWall";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("snowglobes")
    .select("owner_name")
    .eq("slug", slug)
    .maybeSingle();
  const name = data?.owner_name ?? "친구";
  const title = wantsToHear(name);
  const description = `${LETTER_TITLE}. 편지를 남겨보세요`;
  return {
    title: `${name}의 스노우볼 우체통`,
    description,
    openGraph: { title, description, siteName: "소복소복 눈꽃 우체국", locale: "ko_KR", type: "website" },
  };
}

export default async function GlobePage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: globe } = await supabase
    .from("snowglobes")
    .select("id, owner_id, owner_name, object_id")
    .eq("slug", slug)
    .maybeSingle();
  if (!globe) notFound();

  const def = OBJECTS.find((o) => o.id === globe.object_id) ?? OBJECTS[0];
  const { palette } = def;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isOwner = user?.id === globe.owner_id;

  const { data: count } = await supabase.rpc("letter_count", { p_slug: slug });
  const total = typeof count === "number" ? count : 0;

  // 주인은 언제든 편지를 볼 수 있어요 (새 편지가 위로 와요)
  const rawLetters = isOwner
    ? ((
        await supabase
          .from("letters")
          .select("id, sender_name, body, photo_path, created_at")
          .eq("globe_id", globe.id)
          .order("created_at", { ascending: false })
      ).data ?? [])
    : [];

  // 사진은 비공개 저장소라서, 주인에게만 1시간짜리 임시 주소를 만들어줘요
  const paths = rawLetters.map((l) => l.photo_path).filter((p): p is string => !!p);
  const urlByPath = new Map<string, string>();
  if (paths.length > 0) {
    const { data: signed } = await supabase.storage
      .from("letter-photos")
      .createSignedUrls(paths, 3600);
    for (const s of signed ?? []) {
      if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);
    }
  }
  const letters: WallLetter[] = rawLetters.map((l) => ({
    id: l.id,
    sender_name: l.sender_name,
    body: l.body,
    photoUrl: l.photo_path ? (urlByPath.get(l.photo_path) ?? null) : null,
    photoPath: l.photo_path,
  }));

  return (
    <main
      className="min-h-screen overflow-x-hidden px-5 pb-16 pt-8 transition-colors duration-700"
      style={{ background: palette.page, color: palette.ink }}
    >
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div className="flex w-full items-center justify-between text-sm opacity-70">
          <Link href="/">소복소복 눈꽃 우체국</Link>
          {user && (
            <Link href="/me" className="underline underline-offset-4">
              마이페이지
            </Link>
          )}
        </div>

        <div className="mt-6 w-full">
          <Snowball def={def} ownerName={globe.owner_name} letterCount={total} />
        </div>

        {isOwner ? (
          <section className="mt-10 w-full text-center">
            <p className="font-display text-2xl">
              {total > 0 ? `편지 ${total}통이 쌓였어요` : "첫 편지를 기다리고 있어요"}
            </p>
            <p className="mt-1 text-sm opacity-75">
              {total >= 10
                ? "스노우볼이 다 꾸며졌어요. 캐롤도 흘러요."
                : `편지가 ${10 - total}통 더 쌓이면 스노우볼이 완성되고 캐롤이 흘러요.`}
            </p>
            <ShareBox name={globe.owner_name} accent={palette.accent} />
            <EditDesign
              globeId={globe.id}
              objectId={globe.object_id}
              ownerName={globe.owner_name}
              accent={palette.accent}
            />
          </section>
        ) : (
          <LetterForm
            globeId={globe.id}
            ownerName={globe.owner_name}
            accent={palette.accent}
            userId={user?.id ?? null}
            slug={slug}
          />
        )}

        {isOwner && letters.length > 0 && <PolaroidWall letters={letters} slug={slug} />}
      </div>
    </main>
  );
}
