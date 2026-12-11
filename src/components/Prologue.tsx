"use client";

import { useState } from "react";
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
        {/* 쪽지·종이 같은 HTML 배경용 (px 단위) */}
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

// ───────── 스티커 조각들 ─────────
function Star() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
      <g filter="url(#paper-cut-thin)">
        <path
          d="M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z"
          fill="#f3d48a"
        />
      </g>
    </svg>
  );
}

function Heart() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
      <g filter="url(#paper-cut-thin)">
        <path
          d="M50 88 C10 58 8 30 28 22 C40 18 48 26 50 34 C52 26 60 18 72 22 C92 30 90 58 50 88 Z"
          fill="#e79aa6"
        />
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

// ───────── 롤링페이퍼 ─────────
type Note = {
  text: string;
  from: number; // 이 장면부터 붙어요
  delay: number;
  left: number; // 종이 안에서의 위치(%)
  top: number;
  rot: number;
  color: string;
};

const NOTES: Note[] = [
  { text: "올해도 고생했다 진짜", from: 1, delay: 0.2, left: 5, top: 17, rot: -3, color: "#f3e2a9" },
  { text: "밥 한번 먹자 (진심)", from: 1, delay: 1.0, left: 51, top: 13, rot: 2.5, color: "#f2c9cf" },
  { text: "너 덕분에 학교 다녔음ㅋㅋ", from: 1, delay: 1.8, left: 7, top: 38, rot: 2, color: "#c6d9ec" },
  { text: "연락 자주 못 해서 미안..", from: 2, delay: 0.2, left: 52, top: 35, rot: -2.5, color: "#cfe3c8" },
  { text: "생일 때 케이크 사줘서 고마웠어", from: 2, delay: 1.0, left: 5, top: 59, rot: -2, color: "#f1d3b3" },
  { text: "이거 쓰는 중에 갑자기 울컥함", from: 2, delay: 1.8, left: 50, top: 57, rot: 3, color: "#d9d0ea" },
];

type Sticker = {
  kind: "obj" | "star" | "heart";
  id?: string;
  from: number;
  delay: number;
  left: number;
  top: number;
  w: number;
  rot: number;
};

const STICKERS: Sticker[] = [
  { kind: "star", from: 2, delay: 2.4, left: 80, top: 2, w: 12, rot: 14 },
  { kind: "heart", from: 2, delay: 2.7, left: 38, top: 76, w: 10, rot: -10 },
  { kind: "obj", id: "snowman", from: 2, delay: 3.0, left: 70, top: 76, w: 26, rot: 4 },
  { kind: "obj", id: "cat", from: 2, delay: 3.3, left: 4, top: 80, w: 22, rot: -6 },
  { kind: "obj", id: "bear", from: 3, delay: 0.2, left: 74, top: 0, w: 22, rot: 8 },
];

const FINAL_LINES = ["친구들한테 이거", "받아볼래?"];
const LAST = 3;

const FLAKES = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 5 + ((i * 5) % 6),
  delay: -((i * 0.7) % 5),
  dur: 4 + (i % 4),
}));

export default function Prologue({ onClose }: { onClose: () => void }) {
  const [scene, setScene] = useState(0);
  const last = scene === LAST;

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

      {/* 눈송이 종이 조각 */}
      {FLAKES.map((f, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="cut-snow pointer-events-none absolute top-0 rounded-full bg-[#fffaf0] opacity-80"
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

      {/* 롤링페이퍼: 아무 데나 눌러도 다음으로 넘어가요 */}
      <div
        className="relative z-10 mx-auto mt-2 w-full max-w-md flex-1 cursor-pointer px-5"
        onClick={next}
      >
        <div className="relative mx-auto h-full max-h-[520px] w-full">
          <div className="cut-in-up absolute inset-x-0 top-[2%] bottom-[6%]">
            <div className="cut-jitter relative h-full w-full" style={{ transform: "rotate(-1.2deg)" }}>
              {/* 종이 한 장 */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[#fffaf0] shadow-[3px_6px_0_rgba(10,16,48,0.3)]"
                style={{ filter: "url(#paper-rough)" }}
              />
              {/* 줄무늬 */}
              <div
                aria-hidden="true"
                className="absolute inset-x-5 top-[12%] bottom-4 opacity-40"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(transparent 0 27px, #d8cdb9 27px 28px)",
                }}
              />
              <p className="font-display absolute left-6 top-4 text-[1.7rem] leading-none">
                너에게
              </p>
              <span
                aria-hidden="true"
                className="absolute left-6 top-[3.4rem] h-[3px] w-14 -rotate-1 rounded-full bg-[#e79aa6]"
              />

              {NOTES.filter((n) => n.from <= scene).map((n, i) => (
                <div
                  key={i}
                  className="absolute w-[43%]"
                  style={{ left: `${n.left}%`, top: `${n.top}%` }}
                >
                  <div className="cut-pop" style={{ animationDelay: `${n.delay}s` }}>
                    <div
                      className="cut-jitter relative px-3 py-3"
                      style={{ transform: `rotate(${n.rot}deg)`, animationDelay: `${-(i % 4) * 0.2}s` }}
                    >
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 shadow-[1px_2px_0_rgba(60,40,20,0.25)]"
                        style={{ background: n.color, filter: "url(#paper-rough)" }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -top-2 left-1/2 h-4 w-10 -translate-x-1/2 bg-[#fffaf0]/70"
                      />
                      <p className="font-display relative break-keep text-[0.95rem] leading-snug">{n.text}</p>
                    </div>
                  </div>
                </div>
              ))}

              {STICKERS.filter((s) => s.from <= scene).map((s, i) => (
                <div
                  key={i}
                  className="absolute"
                  style={{ left: `${s.left}%`, top: `${s.top}%`, width: `${s.w}%` }}
                >
                  <div className="cut-pop" style={{ animationDelay: `${s.delay}s` }}>
                    <div
                      className="cut-jitter"
                      style={{ transform: `rotate(${s.rot}deg)`, animationDelay: `${-(i % 4) * 0.2}s` }}
                    >
                      <div style={{ aspectRatio: "1 / 1" }}>
                        {s.kind === "obj" && s.id ? (
                          <Obj id={s.id} />
                        ) : s.kind === "star" ? (
                          <Star />
                        ) : (
                          <Heart />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 마지막 장면의 한 줄 */}
      <div className="relative z-10 mx-auto min-h-[104px] w-full max-w-md px-6 pb-3 pt-4">
        {last && (
          <div key="final" className="cut-text relative px-5 py-4 text-center">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[#fffaf0] shadow-[2px_4px_0_rgba(10,16,48,0.35)]"
              style={{ filter: "url(#paper-rough)" }}
            />
            <span
              aria-hidden="true"
              className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3 bg-[#f2b8b5]/80 shadow-[0_1px_2px_rgba(0,0,0,0.15)]"
              style={{ filter: "url(#paper-rough)" }}
            />
            {FINAL_LINES.map((line, i) => (
              <p key={i} className="font-display text-[1.3rem] leading-snug">
                {line}
              </p>
            ))}
            <p className="mt-1 text-xs opacity-60">10통 넘으면 캐롤도 나와요</p>
          </div>
        )}
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between px-6 pb-6 pt-2">
        <div className="flex gap-2" aria-hidden="true">
          {Array.from({ length: LAST + 1 }, (_, i) => (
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
          {last ? "스노우볼 만들기" : "다음"}
        </button>
      </div>
    </div>
  );
}
