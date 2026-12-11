"use client";

import { useEffect, useState } from "react";
import Prologue, { PROLOGUE_KEY } from "@/components/Prologue";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Snowball from "@/components/Snowball";
import ObjectPicker from "@/components/ObjectPicker";
import { OBJECTS } from "@/lib/objects";
import { createClient } from "@/lib/supabase/client";
import { SnowSpinner } from "@/components/SnowLoader";
import { HOME_SUB, HOME_TITLE, SERVICE_NAME } from "@/lib/copy";

const STEPS = [
  { n: "1", title: "스노우볼 만들기", body: "가운데 둘 오브제를 고르면 스노우볼 색이 바뀌어요." },
  { n: "2", title: "링크 보내기", body: "친구들은 카카오로 간단히 로그인해서 편지를 부쳐요." },
  { n: "3", title: "편지 모아보기", body: "쌓인 편지는 언제든 열어볼 수 있고, 10통이 넘으면 캐롤이 흘러요." },
];

export default function HomeClient({
  loggedIn,
  globeSlug,
}: {
  loggedIn: boolean;
  globeSlug: string | null;
}) {
  const router = useRouter();
  const [prologue, setPrologue] = useState(false);
  // 처음 찾아온 사람에게만 프롤로그를 보여줘요 (편지를 쓰고 넘어온 사람이나 로그인 직후는 건너뛰어요)
  useEffect(() => {
    let show = false;
    try {
      const q = new URLSearchParams(window.location.search);
      show = !localStorage.getItem(PROLOGUE_KEY) && !q.get("from") && !q.get("login") && !loggedIn;
    } catch {}
    if (!show) return;
    const id = window.setTimeout(() => setPrologue(true), 0);
    return () => window.clearTimeout(id);
  }, [loggedIn]);
  const [selected, setSelected] = useState(OBJECTS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { palette } = selected;

  // 카카오 로그인 후에는 /create 로 가요. 이미 만든 사람은 거기서 자기 우체통으로 이동해요.
  const loginWithKakao = async (withPick: boolean) => {
    setBusy(true);
    setError("");
    const supabase = createClient();
    const next = withPick ? `/create?obj=${selected.id}` : "/create";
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

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
  };

  return (
    <main
      className="min-h-screen overflow-x-hidden px-5 pb-16 pt-8 transition-colors duration-700"
      style={{ background: palette.page, color: palette.ink }}
    >
      {prologue && <Prologue onClose={() => setPrologue(false)} />}
      <div className="mx-auto flex max-w-md flex-col items-center">
        <p className="text-sm opacity-70">{SERVICE_NAME}</p>

        <h1 className="font-display mt-3 text-center text-[2.6rem] leading-[1.15]">
          {HOME_TITLE[0]}
          <br />
          {HOME_TITLE[1]}
        </h1>
        <p className="mt-3 text-center text-base opacity-80">{HOME_SUB}</p>

        <div className="mt-8 w-full">
          <Snowball def={selected} ownerName="소복이" letterCount={12} music={false} />
        </div>
        <p className="mt-3 text-sm opacity-60">스노우볼을 눌러서 흔들어보세요</p>

        <section className="mt-10 w-full">
          <h2 className="font-display text-center text-xl">
            {globeSlug ? "다른 친구들도 구경해보세요" : "1. 가운데에 둘 친구를 골라보세요"}
          </h2>
          <div className="mt-4">
            <ObjectPicker selected={selected} onSelect={setSelected} />
          </div>
        </section>

        {error && (
          <p role="alert" className="mt-6 text-center text-sm font-bold text-[#c0392b]">
            {error}
          </p>
        )}

        <div className="mt-8 flex w-full flex-col gap-3">
          {loggedIn && globeSlug ? (
            <>
              <Link
                href={`/s/${globeSlug}`}
                className="block w-full rounded-2xl py-4 text-center text-lg font-bold text-white shadow-md transition active:scale-[0.98]"
                style={{ background: palette.accent }}
              >
                내 스노우볼 보러가기
              </Link>
              <Link href="/me" className="text-center text-sm underline opacity-70">
                마이페이지 · 내가 남긴 편지 보기
              </Link>
              <button type="button" onClick={logout} className="text-sm underline opacity-60">
                로그아웃
              </button>
            </>
          ) : loggedIn ? (
            <>
              <Link
                href={`/create?obj=${selected.id}`}
                className="block w-full rounded-2xl py-4 text-center text-lg font-bold text-white shadow-md transition active:scale-[0.98]"
                style={{ background: palette.accent }}
              >
                이 친구로 스노우볼 만들기
              </Link>
              <Link href="/me" className="text-center text-sm underline opacity-70">
                마이페이지 · 내가 남긴 편지 보기
              </Link>
              <button type="button" onClick={logout} className="text-sm underline opacity-60">
                로그아웃
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => loginWithKakao(true)}
                className="w-full rounded-2xl bg-[#FEE500] py-4 text-lg font-bold text-[#191919] shadow-md transition active:scale-[0.98] disabled:opacity-60"
              >
                {busy ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <SnowSpinner /> 카카오로 이동 중…
                  </span>
                ) : (
                  "2. 이 친구로 스노우볼 만들기"
                )}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => loginWithKakao(false)}
                className="text-center text-sm underline opacity-70 disabled:opacity-40"
              >
                이미 만들었어요 · 내 스노우볼 보러가기
              </button>
              <p className="text-center text-xs opacity-60">
                카카오로 로그인해요. 닉네임만 화면에 써요. 이메일과 사진은 선택 사항이에요.
              </p>
            </>
          )}
        </div>

        <section className="mt-14 w-full">
          <h2 className="font-display text-center text-xl">이렇게 쓰는 거예요</h2>
          <ol className="mt-5 space-y-3">
            {STEPS.map((s) => (
              <li
                key={s.n}
                className="flex items-start gap-4 rounded-2xl p-4 transition-colors duration-700"
                style={{ background: "color-mix(in srgb, currentColor 8%, transparent)" }}
              >
                <span
                  className="font-display grid h-9 w-9 shrink-0 place-items-center rounded-full text-white"
                  style={{ background: palette.accent }}
                >
                  {s.n}
                </span>
                <div>
                  <p className="font-display text-lg leading-tight">{s.title}</p>
                  <p className="mt-1 text-sm opacity-75">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <footer className="mt-12 flex flex-col items-center gap-2 text-xs opacity-50">
          <button type="button" onClick={() => setPrologue(true)} className="underline">
            프롤로그 다시 보기
          </button>
          <span>© 2026 소복소복 눈꽃 우체국</span>
        </footer>
      </div>
    </main>
  );
}
