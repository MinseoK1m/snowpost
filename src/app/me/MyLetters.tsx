"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export type SentLetter = {
  id: string;
  sender_name: string;
  body: string;
  photoUrl: string | null;
  photoPath: string | null;
  createdAt: string;
  toName: string;
  toSlug: string;
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
}

export default function MyLetters({
  letters,
  accent,
}: {
  letters: SentLetter[];
  accent: string;
}) {
  const router = useRouter();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const remove = async (l: SentLetter) => {
    setBusyId(l.id);
    setError("");
    const supabase = createClient();
    const { error: err } = await supabase.rpc("delete_my_letter", { p_id: l.id });
    if (err) {
      setBusyId(null);
      setError("지우지 못했어요. 잠시 뒤에 다시 해주세요.");
      return;
    }
    if (l.photoPath) {
      await supabase.storage.from("letter-photos").remove([l.photoPath]);
    }
    setBusyId(null);
    setConfirmId(null);
    router.refresh();
  };

  if (letters.length === 0) {
    return (
      <p className="mt-3 rounded-2xl bg-white/60 p-4 text-sm opacity-80">
        아직 남긴 편지가 없어요. 친구의 스노우볼 링크로 들어가서 한마디를 남겨보세요.
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-4">
      {error && (
        <p role="alert" className="text-sm font-bold text-[#c0392b]">
          {error}
        </p>
      )}
      {letters.map((l) => (
        <article
          key={l.id}
          className="rounded-2xl bg-[#fffdf8] p-4 text-[#3b3226] shadow-[0_6px_14px_rgba(60,40,20,0.15)]"
        >
          <div className="flex items-center justify-between text-xs text-[#8a7a68]">
            <Link href={`/s/${l.toSlug}`} className="underline underline-offset-4">
              {l.toName}에게
            </Link>
            <span>{formatDate(l.createdAt)}</span>
          </div>
          {l.photoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={l.photoUrl} alt="" className="mt-3 w-full rounded-[3px] object-cover" />
          )}
          <p className="mt-3 whitespace-pre-wrap break-words text-base leading-relaxed">
            {l.body}
          </p>
          <p className="font-display mt-2 text-right text-base text-[#6a5a48]">
            - {l.sender_name}
          </p>

          {confirmId === l.id ? (
            <div className="mt-3 rounded-2xl bg-[#fbeceb] p-3 text-center">
              <p className="text-sm text-[#7a2b24]">
                이 편지를 지울까요? {l.toName}의 우체통에서도 사라져요.
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmId(null)}
                  disabled={busyId === l.id}
                  className="flex-1 rounded-xl bg-white py-2 text-sm font-bold"
                >
                  아니요
                </button>
                <button
                  type="button"
                  onClick={() => remove(l)}
                  disabled={busyId === l.id}
                  className="flex-1 rounded-xl bg-[#c0392b] py-2 text-sm font-bold text-white disabled:opacity-60"
                >
                  {busyId === l.id ? "지우는 중…" : "지우기"}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmId(l.id)}
              className="mt-3 text-sm underline underline-offset-4"
              style={{ color: accent }}
            >
              지우기
            </button>
          )}
        </article>
      ))}
    </div>
  );
}
