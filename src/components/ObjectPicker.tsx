"use client";

import { OBJECTS, ObjectArt, type ObjectDef } from "@/lib/objects";

export default function ObjectPicker({
  selected,
  onSelect,
}: {
  selected: ObjectDef;
  onSelect: (o: ObjectDef) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {OBJECTS.map((o) => {
        const on = o.id === selected.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onSelect(o)}
            aria-pressed={on}
            className="flex flex-col items-center gap-1 rounded-2xl bg-white/90 px-2 pb-2 pt-3 transition active:scale-95"
            style={{
              boxShadow: on
                ? `0 0 0 3px ${selected.palette.accent}`
                : "0 0 0 1px rgba(0,0,0,0.06)",
            }}
          >
            <div
              className="grid h-16 w-16 place-items-center rounded-full"
              style={{
                background: `linear-gradient(180deg, ${o.palette.sky1}, ${o.palette.sky2})`,
              }}
            >
              <ObjectArt def={o} className="h-11 w-11" />
            </div>
            <span className="text-sm text-[#333]">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
