"use client";

import { useState, type CSSProperties } from "react";
import { OBJECTS } from "@/lib/objects";

export const PROLOGUE_KEY = "snowpost-prologue-seen";

// ───────── 종이 오림 질감: 가장자리가 울퉁불퉁 + 하얀 종이 테두리 + 그림자 ─────────
// 0.8초 동안 4가지 모양으로 뚝뚝 바뀌어서, 한 장씩 찍어 이은 것처럼 가장자리가 떨려요.
function PaperDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <PaperFilter id="paper-cut" radius={1.3} scale={2.2} freq={0.06} />
        <PaperFilter id="paper-cut-thin" radius={0.55} scale={1.1} freq={0.05} />
        {/* 글 상자 같은 HTML 배경용 (px 단위) */}
        <filter id="paper-rough" x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

function PaperFilter({
  id,
  radius,
  scale,
  freq,
}: {
  id: string;
  radius: number;
  scale: number;
  freq: number;
}) {
  return (
    <filter id={id} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="2" seed="2" result="n">
        <animate
          attributeName="seed"
          values="2;5;8;3"
          dur="0.8s"
          calcMode="discrete"
          repeatCount="indefinite"
        />
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feMorphology in="d" operator="dilate" radius={radius} result="dil" />
      <feFlood floodColor="#fffaf0" result="paper" />
      <feComposite in="paper" in2="dil" operator="in" result="border" />
      <feDropShadow in="border" dx="0.8" dy="1.8" stdDeviation="1" floodColor="#0a1030" floodOpacity="0.45" result="bs" />
      <feMerge>
        <feMergeNode in="bs" />
        <feMergeNode in="d" />
      </feMerge>
    </filter>
  );
}

// ───────── 종이 조각들 ─────────
function Star() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
      <g filter="url(#paper-cut-thin)">
        <path
          d="M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z"
          fill="#ffd98a"
        />
      </g>
    </svg>
  );
}

function Envelope({ tint }: { tint: string }) {
  return (
    <svg viewBox="0 0 100 70" className="h-full w-full overflow-visible">
      <g filter="url(#paper-cut-thin)">
        <rect x="4" y="8" width="92" height="58" rx="3" fill="#fff6e4" />
        <path d="M4 10 L50 42 L96 10 Z" fill="#f3e3c4" />
        <circle cx="50" cy="42" r="7" fill={tint} />
      </g>
    </svg>
  );
}

function Hills() {
  return (
    <svg
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      className="absolute bottom-0 left-0 h-[44%] w-full overflow-visible"
      aria-hidden="true"
    >
      <g filter="url(#paper-cut-thin)">
        <path d="M-5 14 Q20 2 45 11 T105 8 L105 45 L-5 45 Z" fill="#c9d5ea" />
      </g>
      <g filter="url(#paper-cut-thin)">
        <path d="M-5 24 Q25 13 55 22 T105 19 L105 45 L-5 45 Z" fill="#f6f1e6" />
      </g>
    </svg>
  );
}

function Obj({ id }: { id: string }) {
  const def = OBJECTS.find((o) => o.id === id) ?? OBJECTS[0];
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
      <g filter="url(#paper-cut)">{def.art}</g>
    </svg>
  );
}

// ───────── 이야기 ─────────
type Enter = "left" | "right" | "up" | "pop";
type Item = {
  kind: "obj" | "star" | "envelope";
  id?: string;
  from: number; // 이 장면부터 나와요
  enter: Enter;
  left: number; // %
  bottom: number; // %
  w: number; // 무대 너비 대비 %
  delay?: number;
  rot?: number;
  tint?: string;
  tall?: boolean; // 가로로 긴 조각(편지)은 비율이 달라요
};

const ITEMS: Item[] = [
  { kind: "star", from: 0, enter: "pop", left: 8, bottom: 82, w: 7, delay: 0.3 },
  { kind: "star", from: 0, enter: "pop", left: 30, bottom: 90, w: 5, delay: 0.7 },
  { kind: "star", from: 0, enter: "pop", left: 48, bottom: 76, w: 6, delay: 1.1 },
  { kind: "star", from: 0, enter: "pop", left: 88, bottom: 92, w: 5, delay: 0.5 },
  { kind: "obj", id: "moon", from: 0, enter: "pop", left: 58, bottom: 56, w: 34, delay: 0.1 },

  { kind: "obj", id: "house", from: 1, enter: "left", left: 2, bottom: 3, w: 38 },
  { kind: "obj", id: "snowman", from: 1, enter: "up", left: 38, bottom: 0, w: 34, delay: 0.6 },

  { kind: "obj", id: "tree", from: 2, enter: "right", left: 70, bottom: 2, w: 28 },
  { kind: "obj", id: "cat", from: 2, enter: "left", left: 20, bottom: -4, w: 22, delay: 0.5 },
  { kind: "obj", id: "bear", from: 2, enter: "right", left: 72, bottom: -5, w: 26, delay: 1 },

  { kind: "envelope", from: 3, enter: "up", left: 34, bottom: 32, w: 15, delay: 0.1, rot: -12, tint: "#e8735f" },
  { kind: "envelope", from: 3, enter: "up", left: 46, bottom: 38, w: 15, delay: 0.7, rot: 9, tint: "#7aa7d9" },
  { kind: "envelope", from: 3, enter: "up", left: 24, bottom: 26, w: 15, delay: 1.3, rot: 4, tint: "#f0b44c" },
  { kind: "envelope", from: 3, enter: "up", left: 58, bottom: 30, w: 15, delay: 1.9, rot: -7, tint: "#8fc28b" },
  { kind: "envelope", from: 3, enter: "up", left: 40, bottom: 22, w: 15, delay: 2.5, rot: 14, tint: "#d98fb8" },
];

const SCENES: string[][] = [
  ["눈이 소복소복 내리던", "어느 겨울밤이었어요."],
  ["마을 끝 작은 집 앞에", "눈사람이 혼자 서 있었어요."],
  ["친구들은 하고 싶은 말이 있었지만", "쑥스러워서 올해도 말하지 못했어요."],
  ["그래서 눈꽃 우체국이 문을 열었어요.", "한마디를 두고 가면 소복소복 쌓여요."],
  ["이제 당신의 스노우볼을", "만들어 볼까요?"],
];

const ENTER_CLASS: Record<Enter, string> = {
  left: "cut-in-left",
  right: "cut-in-right",
  up: "cut-in-up",
  pop: "cut-pop",
};

const FLAKES = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 6 + ((i * 5) % 7),
  delay: -((i * 0.7) % 5),
  dur: 4 + (i % 4),
}));

export default function Prologue({ onClose }: { onClose: () => void }) {
  const [scene, setScene] = useState(0);
  const last = scene === SCENES.length - 1;

  const finish = () => {
    try {
      localStorage.setItem(PROLOGUE_KEY, "1");
    } catch {}
    onClose();
  };
  const next = () => (last ? finish() : setScene((s) => s + 1));

  return (
    <div
      className="paper-grain stopmo fixed inset-0 z-[100] flex flex-col overflow-hidden text-[#3b3226]"
      role="dialog"
      aria-modal="true"
      aria-label="프롤로그"
    >
      <PaperDefs />
      {/* 눈 덮인 언덕은 화면 맨 아래까지 이어져요 */}
      <Hills />

      {/* 눈송이 종이 조각 */}
      {FLAKES.map((f, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="cut-snow pointer-events-none absolute top-0 rounded-full bg-[#fffaf0] opacity-90"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            animationDelay: `${f.delay}s`,
            animationDuration: `${f.dur}s`,
          }}
        />
      ))}

      <div className="relative z-10 flex items-center justify-end px-5 pt-4">
        <button
          type="button"
          onClick={finish}
          className="rounded-full bg-[#fffaf0]/90 px-4 py-1.5 text-sm font-bold shadow-[1px_2px_0_rgba(10,16,48,0.35)]"
        >
          건너뛰기
        </button>
      </div>

      {/* 무대: 아무 데나 눌러도 다음으로 넘어가요 */}
      <div
        className="relative z-10 mx-auto mt-2 w-full max-w-md flex-1 cursor-pointer"
        onClick={next}
      >
        <div className="relative mx-auto h-full max-h-[480px] w-full">
          {ITEMS.filter((it) => it.from <= scene).map((it, i) => (
            <div
              key={i}
              className="absolute"
              style={{ left: `${it.left}%`, bottom: `${it.bottom}%`, width: `${it.w}%` }}
            >
              <div
                className={ENTER_CLASS[it.enter]}
                style={{ animationDelay: `${it.delay ?? 0}s` }}
              >
                <div
                  className="cut-jitter"
                  style={
                    {
                      animationDelay: `${-(i % 4) * 0.2}s`,
                      "--rot": `${it.rot ?? 0}deg`,
                      transform: it.rot ? `rotate(${it.rot}deg)` : undefined,
                    } as CSSProperties
                  }
                >
                  {it.kind === "obj" && it.id ? (
                    <div style={{ aspectRatio: "1 / 1" }}>
                      <Obj id={it.id} />
                    </div>
                  ) : it.kind === "star" ? (
                    <div style={{ aspectRatio: "1 / 1" }}>
                      <Star />
                    </div>
                  ) : (
                    <div style={{ aspectRatio: "100 / 70" }}>
                      <Envelope tint={it.tint ?? "#e8735f"} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 이야기 글 상자: 종이를 오려 붙인 느낌 */}
      <div className="relative z-10 mx-auto w-full max-w-md px-6 pb-3 pt-4">
        <div key={scene} className="cut-text relative px-5 py-5 text-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[#fffaf0] shadow-[2px_4px_0_rgba(10,16,48,0.35)]"
            style={{ filter: "url(#paper-rough)" }}
          />
          {/* 마스킹 테이프 */}
          <span
            aria-hidden="true"
            className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3 bg-[#f2b8b5]/80 shadow-[0_1px_2px_rgba(0,0,0,0.15)]"
            style={{ filter: "url(#paper-rough)" }}
          />
          {SCENES[scene].map((line, i) => (
            <p key={i} className="font-display text-[1.2rem] leading-snug">
              {line}
            </p>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between px-6 pb-6 pt-2">
        <div className="flex gap-2" aria-hidden="true">
          {SCENES.map((_, i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: i === scene ? "#fffaf0" : "rgba(255,250,240,0.35)" }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={next}
          className="rounded-full bg-[#ffd98a] px-6 py-3 text-base font-bold shadow-[2px_3px_0_rgba(10,16,48,0.4)] transition active:translate-y-px"
        >
          {last ? "스노우볼 만들러 가기" : "다음"}
        </button>
      </div>
    </div>
  );
}
