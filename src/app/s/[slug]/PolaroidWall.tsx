"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { playOpen } from "@/lib/sound";

export type WallLetter = {
  id: string;
  sender_name: string;
  body: string;
  photoUrl: string | null;
  photoPath: string | null;
};

function rnd(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

const BULBS = [0.1, 0.3, 0.5, 0.7, 0.9];
const BULB_COLORS = ["#ffd98a", "#ffb7a8", "#fff2c2", "#c9e3b0", "#ffd98a"];

// 줄이 처지는 곡선 위의 높이(px). viewBox 높이 20, 화면 높이 40px 기준
function sagY(t: number) {
  const y = (1 - t) ** 2 * 3 + 2 * t * (1 - t) * 17 + t ** 2 * 3;
  return y * 2;
}

function Card({
  letter,
  index,
  onOpen,
}: {
  letter: WallLetter;
  index: number;
  onOpen: () => void;
}) {
  const tilt = Math.round((rnd(index * 5 + 2) - 0.5) * 8 * 10) / 10;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="relative mt-3 block w-full origin-top text-left transition-transform duration-300 hover:rotate-0 active:scale-95"
      style={{ transform: `rotate(${tilt}deg)` }}
      aria-label={`${letter.sender_name}의 편지 열기`}
    >
      {/* 집게 */}
      <span className="absolute -top-3 left-1/2 z-10 h-6 w-2.5 -translate-x-1/2 rounded-[3px] bg-[#c9a36b] shadow-sm" />
      <span className="absolute -top-3 left-1/2 z-10 h-1 w-2.5 -translate-x-1/2 rounded-t-[3px] bg-[#a9824d]" />
      <div className="rounded-[3px] bg-[#fffdf8] p-2 pb-3 shadow-[0_6px_14px_rgba(60,40,20,0.22)]">
        {letter.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={letter.photoUrl}
            alt=""
            className="aspect-square w-full bg-[#eee] object-cover"
            loading="lazy"
          />
        ) : (
          <div className="grid aspect-square w-full place-items-center bg-[#f3ece0] px-2 text-center">
            <p className="line-clamp-5 whitespace-pre-wrap break-words text-xs leading-relaxed text-[#6a5a48]">
              {letter.body}
            </p>
          </div>
        )}
        <p className="font-display mt-2 truncate text-center text-sm text-[#5a4a38]">
          {letter.sender_name}
        </p>
      </div>
    </button>
  );
}

export default function PolaroidWall({ letters, slug }: { letters: WallLetter[]; slug: string }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // 이 편지를 폴라로이드 사진처럼 이미지로 저장해요
  const saveImage = async (id: string) => {
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await fetch(`/s/${slug}/keepsake?id=${id}`);
      if (!res.ok) throw new Error("fetch");
      const blob = await res.blob();
      const file = new File([blob], "snowball-letter.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch (e) {
          if (e instanceof DOMException && e.name === "AbortError") return;
        }
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "snowball-letter.png";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      setSaveMsg("이미지를 저장했어요.");
    } catch {
      setSaveMsg("이미지를 만들지 못했어요. 잠시 뒤에 다시 해주세요.");
    } finally {
      setSaving(false);
    }
  };
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [delError, setDelError] = useState("");
  const current = letters.find((l) => l.id === openId) ?? null;

  const close = () => {
    setOpenId(null);
    setConfirming(false);
    setDelError("");
    setSaveMsg("");
  };

  const remove = async () => {
    if (!current) return;
    setDeleting(true);
    setDelError("");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("letters")
      .delete()
      .eq("id", current.id)
      .select("id");
    if (error || !data || data.length === 0) {
      setDeleting(false);
      setDelError("지우지 못했어요. 잠시 뒤에 다시 해주세요.");
      return;
    }
    if (current.photoPath) {
      await supabase.storage.from("letter-photos").remove([current.photoPath]);
    }
    setDeleting(false);
    close();
    router.refresh();
  };

  const rows: WallLetter[][] = [];
  for (let i = 0; i < letters.length; i += 2) rows.push(letters.slice(i, i + 2));

  return (
    <div className="mt-8 w-full">
      {rows.map((row, ri) => (
        <div key={ri} className="relative mb-4 pt-1">
          <svg
            viewBox="0 0 100 20"
            preserveAspectRatio="none"
            className="absolute left-0 top-0 h-10 w-full"
            aria-hidden="true"
          >
            <path
              d="M0 3 Q50 17 100 3"
              fill="none"
              stroke="#8b6f4e"
              strokeWidth="1.4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {BULBS.map((t, bi) => (
            <span
              key={bi}
              className="absolute h-2.5 w-2.5 -translate-x-1/2 rounded-full"
              style={{
                left: `${t * 100}%`,
                top: `${sagY(t) + 1}px`,
                background: BULB_COLORS[(bi + ri) % BULB_COLORS.length],
                boxShadow: `0 0 10px 3px ${BULB_COLORS[(bi + ri) % BULB_COLORS.length]}99`,
              }}
            />
          ))}
          <div className="relative grid grid-cols-2 gap-5 px-3 pt-4">
            {row.map((l, ci) => (
              <Card
                key={l.id}
                letter={l}
                index={ri * 2 + ci}
                onOpen={() => {
                  playOpen();
                  setOpenId(l.id);
                }}
              />
            ))}
          </div>
        </div>
      ))}

      {current && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-5"
          onClick={close}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-h-[88vh] w-full max-w-sm overflow-y-auto rounded-[6px] bg-[#fffdf8] p-4 pb-5 text-[#3b3226] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {current.photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={current.photoUrl} alt="" className="w-full rounded-[3px] object-cover" />
            )}
            <p className="mt-4 whitespace-pre-wrap break-words text-base leading-relaxed">
              {current.body}
            </p>
            <p className="font-display mt-3 text-right text-lg text-[#6a5a48]">
              - {current.sender_name}
            </p>
            <button
              type="button"
              onClick={() => saveImage(current.id)}
              disabled={saving}
              className="mt-4 w-full rounded-2xl border-2 border-[#3b3226] py-3 font-bold text-[#3b3226] disabled:opacity-60"
            >
              {saving ? "이미지 만드는 중…" : "이미지로 저장하기"}
            </button>
            {saveMsg && <p className="mt-2 text-center text-sm text-[#8a7a68]">{saveMsg}</p>}
            <button
              type="button"
              onClick={close}
              className="mt-3 w-full rounded-2xl bg-[#3b3226] py-3 font-bold text-white"
            >
              닫기
            </button>
            {confirming ? (
              <div className="mt-3 rounded-2xl bg-[#fbeceb] p-3 text-center">
                <p className="text-sm text-[#7a2b24]">
                  이 편지를 지울까요? 지우면 되돌릴 수 없어요.
                </p>
                {delError && (
                  <p role="alert" className="mt-1 text-sm font-bold text-[#c0392b]">
                    {delError}
                  </p>
                )}
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    disabled={deleting}
                    className="flex-1 rounded-xl bg-white py-2 text-sm font-bold text-[#3b3226]"
                  >
                    아니요
                  </button>
                  <button
                    type="button"
                    onClick={remove}
                    disabled={deleting}
                    className="flex-1 rounded-xl bg-[#c0392b] py-2 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {deleting ? "지우는 중…" : "지우기"}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="mt-3 w-full text-center text-sm text-[#8a7a68] underline underline-offset-4"
              >
                이 편지 지우기
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
