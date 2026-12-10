"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const MAX = 500;

export default function LetterForm({
  globeId,
  ownerName,
  when,
  accent,
}: {
  globeId: string;
  ownerName: string;
  when: string;
  accent: string;
}) {
  const router = useRouter();
  const [sender, setSender] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) {
      setError("편지 내용을 적어주세요.");
      return;
    }
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { error: err } = await supabase.from("letters").insert({
      globe_id: globeId,
      sender_name: sender.trim() || "익명",
      body: text,
    });
    setBusy(false);
    if (err) {
      setError("편지를 부치지 못했어요. 잠시 뒤에 다시 해주세요.");
      return;
    }
    setSent(true);
    setBody("");
    router.refresh();
  };

  if (sent) {
    return (
      <section className="mt-10 w-full rounded-3xl bg-white/90 p-6 text-center text-[#222] shadow-sm">
        <p className="font-display text-2xl">편지를 부쳤어요</p>
        <p className="mt-2 text-sm text-[#555]">
          {ownerName}에게 {when}에 소복소복 도착할 거예요.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-5 rounded-full px-5 py-2 text-sm font-bold text-white"
          style={{ background: accent }}
        >
          편지 하나 더 부치기
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={submit} className="mt-10 w-full">
      <h2 className="font-display text-center text-xl">
        {ownerName}에게 편지 부치기
      </h2>
      <p className="mt-1 text-center text-sm opacity-75">
        {when}에 전달돼요. 그때까지는 {ownerName}도 읽을 수 없어요.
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
        {busy ? "부치는 중…" : "편지 부치기"}
      </button>
    </form>
  );
}
