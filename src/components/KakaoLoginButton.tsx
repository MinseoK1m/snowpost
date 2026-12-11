"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { SnowSpinner } from "@/components/SnowLoader";

// 카카오로 로그인하고, 끝나면 next(우리 사이트 안의 경로)로 돌아와요.
export default function KakaoLoginButton({
  next,
  label,
}: {
  next: string;
  label: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const go = async () => {
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "kakao",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        scopes: "profile_nickname",
      },
    });
    if (err) {
      setError("로그인을 시작하지 못했어요. 잠시 뒤에 다시 해주세요.");
      setBusy(false);
    }
  };

  return (
    <div className="w-full">
      <button
        type="button"
        disabled={busy}
        onClick={go}
        className="w-full rounded-2xl bg-[#FEE500] py-4 text-lg font-bold text-[#191919] shadow-md transition active:scale-[0.98] disabled:opacity-60"
      >
        {busy ? (
          <span className="inline-flex items-center justify-center gap-2">
            <SnowSpinner /> 카카오로 이동 중…
          </span>
        ) : (
          label
        )}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-center text-sm font-bold text-[#c0392b]">
          {error}
        </p>
      )}
    </div>
  );
}
