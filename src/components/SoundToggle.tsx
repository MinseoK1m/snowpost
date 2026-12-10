"use client";

import { useEffect, useSyncExternalStore } from "react";
import { isSoundOn, playPreview, setSoundOn, subscribeSound, unlockAudio } from "@/lib/sound";

export default function SoundToggle() {
  // 서버에서는 켜짐으로 그리고, 브라우저에서 저장된 선택을 읽어요
  const on = useSyncExternalStore(subscribeSound, isSoundOn, () => true);

  useEffect(() => {
    // 처음 화면을 누르는 순간 소리를 쓸 수 있게 준비해요
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const toggle = () => {
    const next = !on;
    setSoundOn(next);
    if (next) playPreview();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={on ? "효과음 끄기" : "효과음 켜기"}
      aria-pressed={on}
      className="fixed right-3 top-3 z-40 grid h-10 w-10 place-items-center rounded-full bg-white/80 text-[#3b4a66] shadow-md backdrop-blur transition active:scale-95"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor" stroke="none" />
        {on ? (
          <>
            <path d="M15.5 9a4 4 0 0 1 0 6" />
            <path d="M18 6.5a8 8 0 0 1 0 11" />
          </>
        ) : (
          <path d="M16 9.5l5 5M21 9.5l-5 5" />
        )}
      </svg>
    </button>
  );
}
