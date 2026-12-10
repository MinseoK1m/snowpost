"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ObjectArt, type ObjectDef } from "@/lib/objects";

type Flake = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
};

const SIZE = 680; // 캔버스 내부 해상도 (화면 크기는 CSS로 맞춰요)
const FLAKES = 110;

function makeFlake(spread = true): Flake {
  const r = 2 + Math.random() * 4.5;
  return {
    x: Math.random() * SIZE,
    y: spread ? Math.random() * SIZE : -10,
    r,
    vx: 0,
    vy: 0,
    phase: Math.random() * Math.PI * 2,
  };
}

const MAX_SHOWN = 40;

function rnd(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

export default function Snowball({
  def,
  ownerName,
  letterCount = 0,
}: {
  def: ObjectDef;
  ownerName: string;
  letterCount?: number;
}) {
  const { palette } = def;
  const shown = Math.max(0, Math.min(Math.floor(letterCount), MAX_SHOWN));
  const moundH = Math.round((22 + shown * 0.25) * 10) / 10;
  const objBottom = Math.round((8 + shown * 0.15) * 10) / 10;
  const envColors = ["#ffffff", palette.accent, "#ffd6e0", "#ffe9a8", palette.base];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flakesRef = useRef<Flake[]>([]);
  const snowColorRef = useRef(palette.snow);
  const lastShakeRef = useRef(0);
  const [wobble, setWobble] = useState(false);

  useEffect(() => {
    snowColorRef.current = palette.snow;
  }, [palette.snow]);

  const shake = useCallback((power = 1) => {
    const now = performance.now();
    if (now - lastShakeRef.current < 350) return;
    lastShakeRef.current = now;
    for (const f of flakesRef.current) {
      f.vx += (Math.random() - 0.5) * 9 * power;
      f.vy -= (2 + Math.random() * 9) * power;
    }
    setWobble(true);
    window.setTimeout(() => setWobble(false), 700);
  }, []);

  // 눈송이 애니메이션
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    flakesRef.current = Array.from({ length: FLAKES }, () => makeFlake());
    let raf = 0;
    let t = 0;

    const tick = () => {
      t += 0.016;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.fillStyle = snowColorRef.current;
      for (const f of flakesRef.current) {
        const fall = 0.45 + f.r * 0.12;
        f.vy += (fall - f.vy) * 0.025;
        f.vx += (0 - f.vx) * 0.03;
        f.x += f.vx + Math.sin(t * 1.4 + f.phase) * 0.35;
        f.y += f.vy;
        if (f.y > SIZE * 0.9) {
          Object.assign(f, makeFlake(false));
        }
        if (f.x < -10) f.x = SIZE + 10;
        if (f.x > SIZE + 10) f.x = -10;
        ctx.globalAlpha = 0.55 + f.r / 12;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // 폰을 흔들면 반응
  useEffect(() => {
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const g = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0);
      if (g > 24) shake(Math.min(1.8, g / 24));
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, [shake]);

  const askMotionPermission = async () => {
    const DME = DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };
    if (typeof DME.requestPermission === "function") {
      try {
        await DME.requestPermission();
      } catch {
        // 거절하면 터치로 흔들 수 있어요
      }
    }
    shake(1);
  };

  return (
    <div className="mx-auto w-[min(78vw,340px)] select-none">
      <button
        type="button"
        onClick={() => shake(1)}
        aria-label="스노우볼 흔들기"
        className={`relative block aspect-square w-full cursor-pointer overflow-hidden rounded-full border-[5px] border-white/80 shadow-[inset_0_-14px_30px_rgba(0,0,0,0.08),0_18px_40px_rgba(0,0,0,0.12)] transition-[background] duration-700 ${
          wobble ? "animate-wobble" : ""
        }`}
        style={{
          background: `linear-gradient(180deg, ${palette.sky1}, ${palette.sky2})`,
        }}
      >
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          className="absolute inset-0 h-full w-full"
        />
        <div
          className="absolute -bottom-[6%] left-[-10%] w-[120%] rounded-[50%] transition-[background,height] duration-700"
          style={{ background: palette.snow, height: `${moundH}%` }}
        />
        {Array.from({ length: shown }, (_, i) => {
          const y = Math.round((2 + rnd(i * 3 + 2) * (moundH - 8)) * 10) / 10;
          const halfWidth = Math.sqrt(2500 - (50 - y) ** 2);
          const x = Math.round((50 + (rnd(i * 3 + 1) * 2 - 1) * Math.max(8, halfWidth - 9)) * 10) / 10;
          const tilt = Math.round((rnd(i * 3 + 3) - 0.5) * 56);
          return (
            <div
              key={i}
              className="animate-drop absolute w-[9%]"
              style={{ left: `${x - 4.5}%`, bottom: `${y}%`, animationDelay: `${Math.min(i, 12) * 40}ms` }}
            >
              <svg
                viewBox="0 0 28 20"
                className="block w-full drop-shadow-sm"
                style={{ transform: `rotate(${tilt}deg)` }}
                aria-hidden="true"
              >
                <rect x="1" y="1" width="26" height="18" rx="2.5" fill={envColors[i % envColors.length]} stroke="rgba(0,0,0,0.18)" />
                <path d="M2 3 L14 12 L26 3" fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
            </div>
          );
        })}
        <ObjectArt
          def={def}
          className="absolute left-1/2 w-[44%] -translate-x-1/2 drop-shadow-sm transition-[bottom] duration-700"
          style={{ bottom: `${objBottom}%` }}
        />
        <div className="absolute left-[15%] top-[9%] h-[11%] w-[20%] -rotate-[35deg] rounded-full bg-white/55 blur-[3px]" />
      </button>

      <div
        className="relative -mt-3 rounded-b-[28px] rounded-t-xl px-4 pb-4 pt-5 text-center shadow-[0_10px_24px_rgba(0,0,0,0.15)] transition-colors duration-700"
        style={{ background: palette.base }}
      >
        <p className="font-display text-lg leading-tight text-white drop-shadow-sm">
          {ownerName}의 스노우볼 우체통
        </p>
        <p className="mt-0.5 text-xs text-white/75">
          {letterCount > 0
            ? `편지 ${letterCount}통이 쌓였어요 · 12월 25일 배달`
            : "12월 25일에 배달돼요"}
        </p>
      </div>

      <button
        type="button"
        onClick={askMotionPermission}
        className="mx-auto mt-4 hidden rounded-full border border-current/20 px-4 py-1.5 text-sm opacity-80 pointer-coarse:block"
      >
        폰 흔들기 켜기
      </button>
    </div>
  );
}
