"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Snowball from "@/components/Snowball";
import ObjectPicker from "@/components/ObjectPicker";
import { OBJECTS } from "@/lib/objects";
import { createClient } from "@/lib/supabase/client";
import { SnowSpinner } from "@/components/SnowLoader";

export default function CreateForm({
  userId,
  defaultName,
  initialObjectId,
}: {
  userId: string;
  defaultName: string;
  initialObjectId?: string;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState(
    OBJECTS.find((o) => o.id === initialObjectId) ?? OBJECTS[0],
  );
  const [name, setName] = useState(defaultName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { palette } = selected;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("우체통 주인 이름을 적어주세요.");
      return;
    }
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { data, error: err } = await supabase
      .from("snowglobes")
      .insert({ owner_id: userId, owner_name: trimmed, object_id: selected.id })
      .select("slug")
      .single();
    if (err || !data) {
      setError("만들지 못했어요. 잠시 뒤에 다시 해주세요.");
      setBusy(false);
      return;
    }
    router.push(`/s/${data.slug}`);
  };

  return (
    <main
      className="min-h-screen overflow-x-hidden px-5 pb-16 pt-8 transition-colors duration-700"
      style={{ background: palette.page, color: palette.ink }}
    >
      <form onSubmit={submit} className="mx-auto flex max-w-md flex-col items-center">
        <h1 className="font-display text-center text-3xl leading-tight">
          나만의 스노우볼
          <br />
          우체통 만들기
        </h1>

        <div className="mt-8 w-full">
          <Snowball def={selected} ownerName={name.trim() || "나"} />
        </div>

        <section className="mt-10 w-full">
          <h2 className="font-display text-center text-xl">가운데에 둘 친구</h2>
          <div className="mt-4">
            <ObjectPicker selected={selected} onSelect={setSelected} />
          </div>
        </section>

        <section className="mt-8 w-full">
          <label htmlFor="owner" className="font-display block text-center text-xl">
            우체통 주인 이름
          </label>
          <input
            id="owner"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            maxLength={12}
            placeholder="예: 소복이"
            className="mt-3 w-full rounded-2xl border-0 bg-white/90 px-4 py-3 text-center text-lg text-[#222] outline-none focus:ring-4"
            style={{ ["--tw-ring-color" as string]: palette.accent }}
          />
          <p className="mt-2 text-center text-xs opacity-60">
            친구들에게 &ldquo;{name.trim() || "○○"}의 스노우볼 우체통&rdquo;으로 보여요. 최대 12자.
          </p>
        </section>

        {error && (
          <p role="alert" className="mt-4 text-center text-sm font-bold text-[#c0392b]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-8 w-full rounded-2xl py-4 text-lg font-bold text-white shadow-md transition active:scale-[0.98] disabled:opacity-60"
          style={{ background: palette.accent }}
        >
          {busy ? (
            <span className="inline-flex items-center justify-center gap-2">
              <SnowSpinner /> 만드는 중…
            </span>
          ) : (
            "우체통 열기"
          )}
        </button>
      </form>
    </main>
  );
}
