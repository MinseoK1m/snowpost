"use client";

import { useState } from "react";
import { shareText } from "@/lib/copy";

export default function ShareBox({ name, accent }: { name: string; accent: string }) {
  const [copied, setCopied] = useState(false);
  const [storyBusy, setStoryBusy] = useState(false);
  const [storyMsg, setStoryMsg] = useState("");

  const share = async () => {
    const url = window.location.href;
    const text = shareText(name);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "소복소복 눈꽃 우체국", text, url });
        return;
      } catch {
        // 취소하면 복사로 넘어가요
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("이 링크를 복사해서 친구들에게 보내주세요", url);
    }
  };

  const saveStory = async () => {
    setStoryBusy(true);
    setStoryMsg("");
    try {
      const res = await fetch(`${window.location.pathname.replace(/\/$/, "")}/story`);
      if (!res.ok) throw new Error("fetch");
      const blob = await res.blob();
      const file = new File([blob], "snowball-story.png", { type: "image/png" });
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
      a.download = "snowball-story.png";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      setStoryMsg("이미지를 저장했어요. 인스타 스토리에 올리고 링크 스티커를 붙여주세요.");
    } catch {
      setStoryMsg("이미지를 만들지 못했어요. 잠시 뒤에 다시 해주세요.");
    } finally {
      setStoryBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={share}
        className="mt-6 w-full rounded-2xl py-4 text-lg font-bold text-white shadow-md transition active:scale-[0.98]"
        style={{ background: accent }}
      >
        {copied ? "링크를 복사했어요" : "친구들에게 링크 보내기"}
      </button>
      <button
        type="button"
        onClick={saveStory}
        disabled={storyBusy}
        className="mt-3 w-full rounded-2xl border-2 bg-white/70 py-3 text-base font-bold shadow-sm transition active:scale-[0.98] disabled:opacity-60"
        style={{ borderColor: accent, color: accent }}
      >
        {storyBusy ? "이미지 만드는 중…" : "스토리용 이미지 받기"}
      </button>
      {storyMsg && <p className="mt-2 text-sm opacity-75">{storyMsg}</p>}
    </>
  );
}
