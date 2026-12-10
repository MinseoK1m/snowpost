import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Snowball from "@/components/Snowball";
import { OBJECTS } from "@/lib/objects";
import { createClient } from "@/lib/supabase/server";
import { deliveryLabel, isDelivered } from "@/lib/delivery";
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
  const description = `${LETTER_TITLE}. 12/25에 열어볼 편지를 남겨보세요`;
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
    .select("id, owner_id, owner_name, object_id, deliver_at")
    .eq("slug", slug)
    .maybeSingle();
  if (!globe) notFound();

  const def = OBJECTS.find((o) => o.id === globe.object_id) ?? OBJECTS[0];
  const { palette } = def;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isOwner = user?.id === globe.owner_id;
  const delivered = isDelivered(globe.deliver_at);
  const when = deliveryLabel(globe.deliver_at);

  const { data: count } = await supabase.rpc("letter_count", { p_slug: slug });
  const total = typeof count === "number" ? count : 0;

  const rawLetters =
    isOwner && delivered
      ? ((
          await supabase
            .from("letters")
            .select("id, sender_name, body, photo_path, created_at")
            .eq("globe_id", globe.id)
            .order("created_at", { ascending: true })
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
  }));

  return (
    <main
      className="min-h-screen overflow-x-hidden px-5 pb-16 pt-8 transition-colors duration-700"
      style={{ background: palette.page, color: palette.ink }}
    >
      <div className="mx-auto flex max-w-md flex-col items-center">
        <p className="text-sm opacity-70">소복소복 눈꽃 우체국</p>

        <div className="mt-6 w-full">
          <Snowball def={def} ownerName={globe.owner_name} letterCount={total} />
        </div>

        {isOwner ? (
          <section className="mt-10 w-full text-center">
            <p className="font-display text-2xl">편지 {total}통이 쌓였어요</p>
            <p className="mt-1 text-sm opacity-75">
              {delivered
                ? "편지가 배달됐어요. 천천히 읽어보세요."
                : `${when}에 한꺼번에 열려요. 그때까지는 나도 볼 수 없어요.`}
            </p>
            {!delivered && <ShareBox name={globe.owner_name} accent={palette.accent} />}
            <EditDesign
              globeId={globe.id}
              objectId={globe.object_id}
              ownerName={globe.owner_name}
              accent={palette.accent}
            />
          </section>
        ) : delivered ? (
          <p className="mt-10 text-center opacity-80">
            이미 배달이 끝난 우체통이에요.
          </p>
        ) : (
          <LetterForm
            globeId={globe.id}
            ownerName={globe.owner_name}
            when={when}
            accent={palette.accent}
          />
        )}

        {isOwner && delivered && (
          letters.length === 0 ? (
            <p className="mt-8 text-center opacity-70">도착한 편지가 없어요.</p>
          ) : (
            <PolaroidWall letters={letters} />
          )
        )}
      </div>
    </main>
  );
}
