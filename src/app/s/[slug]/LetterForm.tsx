"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { compressPhoto } from "@/lib/compress";
import { SnowSpinner } from "@/components/SnowLoader";
import KakaoLoginButton from "@/components/KakaoLoginButton";
import { playSend } from "@/lib/sound";
import { LETTER_TITLE, ga } from "@/lib/copy";

const MAX = 500;
const COOLDOWN_KEY = "snowpost-last-sent";
const COOLDOWN_MS = 30_000;

function lastSentAt() {
  try {
    return Number(localStorage.getItem(COOLDOWN_KEY)) || 0;
  } catch {
    return 0;
  }
}

export default function LetterForm({
  globeId,
  ownerName,
  accent,
  userId,
  slug,
}: {
  globeId: string;
  ownerName: string;
  accent: string;
  userId: string | null;
  slug: string;
}) {
  const router = useRouter();
  const [sender, setSender] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const text = body.trim();
    if (!text) {
      setError("편지 내용을 적어주세요.");
      return;
    }
    if (/https?:\/\/|www\./i.test(text) || /https?:\/\/|www\./i.test(sender)) {
      setError("링크는 편지에 넣을 수 없어요. 마음만 담아주세요.");
      return;
    }
    const wait = COOLDOWN_MS - (Date.now() - lastSentAt());
    if (wait > 0) {
      setError(`잠시 뒤에 다시 부칠 수 있어요. (${Math.ceil(wait / 1000)}초)`);
      return;
    }
    setBusy(true);
    setError("");
    const supabase = createClient();

    let photoPath: string | null = null;
    if (photo) {
      try {
        const blob = await compressPhoto(photo);
        const path = `${globeId}/${userId}/${crypto.randomUUID()}.jpg`;
        const { error: upErr } = await supabase.storage
          .from("letter-photos")
          .upload(path, blob, { contentType: "image/jpeg" });
        if (upErr) throw upErr;
        photoPath = path;
      } catch {
        setBusy(false);
        setError("사진을 올리지 못했어요. 다른 사진으로 해보거나 사진 없이 부쳐주세요.");
        return;
      }
    }

    const { error: err } = await supabase.from("letters").insert({
      globe_id: globeId,
      sender_name: sender.trim() || "익명",
      body: text,
      photo_path: photoPath,
    });
    setBusy(false);
    if (err) {
      const m = err.message ?? "";
      setError(
        m.includes("links_not_allowed")
          ? "링크는 편지에 넣을 수 없어요. 마음만 담아주세요."
          : m.includes("login_required") || err.code === "42501"
            ? "로그인이 풀렸어요. 새로고침해서 다시 로그인해주세요."
            : m.includes("too_many_letters")
            ? "지금 편지가 한꺼번에 몰리고 있어요. 조금 있다가 다시 부쳐주세요."
            : m.includes("mailbox_full")
              ? "이 우체통은 편지가 가득 찼어요."
              : "편지를 부치지 못했어요. 잠시 뒤에 다시 해주세요.",
      );
      return;
    }
    try {
      localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
    } catch {}
    playSend();
    setSent(true);
    setBody("");
    setPhoto(null);
    router.refresh();
  };

  if (sent) {
    return (
      <section className="mt-10 w-full rounded-3xl bg-white/90 p-6 text-center text-[#222] shadow-sm">
        <p className="font-display text-2xl">편지를 부쳤어요</p>
        <p className="mt-2 text-sm text-[#555]">
          {ownerName}에게 소복소복 도착했어요.
        </p>

        <div
          className="mt-6 rounded-2xl px-4 py-5"
          style={{ background: `color-mix(in srgb, ${accent} 10%, white)` }}
        >
          <p className="font-display text-lg">나도 한마디 받아볼래?</p>
          <p className="mt-1 text-sm text-[#555]">
            나만의 스노우볼을 만들면 친구들의 편지가 소복소복 쌓여요.
          </p>
          <Link
            href="/?from=letter"
            className="mt-4 inline-block rounded-full px-6 py-3 text-base font-bold text-white shadow-sm transition-transform active:scale-95"
            style={{ background: accent }}
          >
            나도 스노우볼 만들기
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-center gap-5 text-sm text-[#777]">
          <button
            type="button"
            onClick={() => setSent(false)}
            className="underline underline-offset-4"
          >
            편지 하나 더 부치기
          </button>
          <Link href="/me" className="underline underline-offset-4">
            내가 보낸 편지 보기
          </Link>
        </div>
      </section>
    );
  }

  if (!userId) {
    return (
      <section className="mt-10 w-full text-center">
        <h2 className="font-display text-2xl">{LETTER_TITLE}</h2>
        <p className="mt-2 text-sm opacity-75">
          {ownerName}
          {ga(ownerName)} 읽고 힘이 날 거예요.
          <br />
          카카오로 로그인하면 편지를 쓸 수 있어요.
          <br />
          보내는 사람을 비워두면 {ownerName}에게는 익명으로 전해져요.
        </p>
        <div className="mt-5">
          <KakaoLoginButton next={`/s/${slug}`} label="카카오로 로그인하고 편지 쓰기" />
        </div>
        <p className="mt-3 text-xs opacity-60">닉네임만 쓰고, 편지에는 이름이 드러나지 않아요.</p>
      </section>
    );
  }

  return (
    <form onSubmit={submit} className="mt-10 w-full">
      <h2 className="font-display text-center text-2xl">{LETTER_TITLE}</h2>
      <p className="mt-2 text-center text-sm opacity-75">
        {ownerName}
        {ga(ownerName)} 읽고 힘이 날 거예요.
        <br />
        보내는 사람을 비워두면 익명으로 전해져요.
      </p>

      <input
        value={sender}
        onChange={(e) => setSender(e.target.value)}
        maxLength={12}
        placeholder="보내는 사람 (비우면 익명)"
        className="mt-5 w-full rounded-2xl bg-white/90 px-4 py-3 text-[#222] outline-none"
      />
      <textarea
        value={body}
        onChange={(e) => {
          setBody(e.target.value);
          setError("");
        }}
        maxLength={MAX}
        rows={6}
        placeholder="따뜻한 한마디를 남겨주세요"
        className="mt-3 w-full resize-none rounded-2xl bg-white/90 px-4 py-3 text-[#222] outline-none"
      />
      <p className="mt-1 text-right text-xs opacity-60">
        {body.length}/{MAX}
      </p>

      <div className="mt-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            setPhoto(e.target.files?.[0] ?? null);
            setError("");
          }}
        />
        {preview ? (
          <div className="flex items-center gap-3 rounded-2xl bg-white/90 p-3 text-[#222]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="첨부할 사진" className="h-16 w-16 rounded-lg object-cover" />
            <p className="flex-1 text-left text-sm">추억 사진이 함께 전달돼요</p>
            <button
              type="button"
              onClick={() => {
                setPhoto(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
              className="rounded-full px-3 py-1 text-sm underline"
            >
              빼기
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full rounded-2xl border-2 border-dashed border-current/30 bg-white/50 py-3 text-sm font-bold"
          >
            + 추억 사진 한 장 달기 (선택)
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-2 text-center text-sm font-bold text-[#c0392b]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-4 w-full rounded-2xl py-4 text-lg font-bold text-white shadow-md transition active:scale-[0.98] disabled:opacity-60"
        style={{ background: accent }}
      >
        {busy ? (
          <span className="inline-flex items-center justify-center gap-2">
            <SnowSpinner /> 부치는 중…
          </span>
        ) : (
          "편지 부치기"
        )}
      </button>
    </form>
  );
}
