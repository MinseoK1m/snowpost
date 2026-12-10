"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ObjectPicker from "@/components/ObjectPicker";
import { OBJECTS } from "@/lib/objects";
import { createClient } from "@/lib/supabase/client";
import { SnowSpinner } from "@/components/SnowLoader";

export default function EditDesign({
  globeId,
  objectId,
  ownerName,
  accent,
}: {
  globeId: string;
  objectId: string;
  ownerName: string;
  accent: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(OBJECTS.find((o) => o.id === objectId) ?? OBJECTS[0]);
  const [name, setName] = useState(ownerName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("우체통 주인 이름을 적어주세요.");
      return;
    }
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { error: err } = await supabase
      .from("snowglobes")
      .update({ owner_name: trimmed, object_id: selected.id })
      .eq("id", globeId);
    setBusy(false);
    if (err) {
      setError("저장하지 못했어요. 잠시 뒤에 다시 해주세요.");
      return;
    }
    setOpen(false);
    router.refresh();
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-4 text-sm underline opacity-70"
      >
        스노우볼 디자인 바꾸기
      </button>
    );
  }

  return (
    <section className="mt-6 w-full rounded-3xl bg-white/50 p-4 text-left">
      <h2 className="font-display text-center text-xl">스노우볼 디자인 바꾸기</h2>
      <div className="mt-4">
        <ObjectPicker selected={selected} onSelect={setSelected} />
      </div>
      <label htmlFor="edit-name" className="font-display mt-5 block text-center text-lg">
        우체통 주인 이름
      </label>
      <input
        id="edit-name"
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setError("");
        }}
        maxLength={12}
        className="mt-2 w-full rounded-2xl bg-white/90 px-4 py-3 text-center text-lg text-[#222] outline-none"
      />
      {error && (
        <p role="alert" className="mt-3 text-center text-sm font-bold text-[#c0392b]">
          {error}
        </p>
      )}
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setError("");
          }}
          className="flex-1 rounded-2xl border-2 border-current/30 py-3 font-bold"
        >
          취소
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={save}
          className="flex-1 rounded-2xl py-3 font-bold text-white shadow-md disabled:opacity-60"
          style={{ background: accent }}
        >
          {busy ? (
            <span className="inline-flex items-center justify-center gap-2">
              <SnowSpinner /> 저장 중…
            </span>
          ) : (
            "저장"
          )}
        </button>
      </div>
    </section>
  );
}
