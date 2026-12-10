"use client";

import { useState } from "react";
import { shareText } from "@/lib/copy";

export default function ShareBox({ name, accent }: { name: string; accent: string }) {
  const [copied, setCopied] = useState(false);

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

  return (
    <button
      type="button"
      onClick={share}
      className="mt-6 w-full rounded-2xl py-4 text-lg font-bold text-white shadow-md transition active:scale-[0.98]"
      style={{ background: accent }}
    >
      {copied ? "링크를 복사했어요" : "친구들에게 링크 보내기"}
    </button>
  );
}
