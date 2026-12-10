"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ObjectArt, type ObjectDef } from "@/lib/objects";
import { CharmArt, CHARM_COUNT } from "@/lib/charms";

type Flake = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
};

// 친구 하나의 상태 (단위: 스노우볼 크기의 %, y는 아래에서부터)
type Charm = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  phase: number;
};

const SIZE = 680; // 캔버스 내부 해상도 (화면 크기는 CSS로 맞춰요)
const FLAKES = 110;
const MAX_SHOWN = 30;
const CHARM_W = 11; // 친구 한 명의 너비(%)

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

function rnd(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

// 눈 위에 앉아 있을 자리 (i번째 친구)
function restPos(i: number, moundH: number) {
  const y = Math.round((2 + rnd(i * 3 + 2) * (moundH - 9)) * 10) / 10;
  const cy = y + CHARM_W / 2;
  const halfWidth = Math.sqrt(Math.max(0, 2500 - (50 - cy) ** 2));
  const x =
    Math.round((50 + (rnd(i * 3 + 1) * 2 - 1) * Math.max(6, halfWidth - 10)) * 10) / 10;
  const rot = Math.round((rnd(i * 3 + 3) - 0.5) * 44);
  return { x, y, rot };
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

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flakesRef = useRef<Flake[]>([]);
  const snowColorRef = useRef(palette.snow);
  const lastShakeRef = useRef(0);
  const charmEls = useRef<(HTMLDivElement | null)[]>([]);
  const charmStates = useRef<Charm[]>([]);
  const shownRef = useRef(shown);
  const moundRef = useRef(moundH);
  const [wobble, setWobble] = useState(false);

  useEffect(() => {
    snowColorRef.current = palette.snow;
    shownRef.current = shown;
    moundRef.current = moundH;
  }, [palette.snow, shown, moundH]);

  const shake = useCallback((power = 1) => {
    const now = performance.now();
    if (now - lastShakeRef.current < 350) return;
    lastShakeRef.current = now;
    for (const f of flakesRef.current) {
      f.vx += (Math.random() - 0.5) * 9 * power;
      f.vy -= (2 + Math.random() * 9) * power;
    }
    // 친구들이 둥실 떠올라요
    for (const c of charmStates.current) {
      c.vy += (0.9 + Math.random() * 0.8) * power;
      c.vx += (Math.random() - 0.5) * 1.1 * power;
      c.vr += (Math.random() - 0.5) * 5 * power;
    }
    setWobble(true);
    window.setTimeout(() => setWobble(false), 700);
  }, []);

  // 눈송이와 친구들 애니메이션
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    flakesRef.current = Array.from({ length: FLAKES }, () => makeFlake());
    let raf = 0;
    let t = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(2.5, (now - last) / 16.67);
      last = now;
      t += 0.016 * dt;

      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.fillStyle = snowColorRef.current;
      for (const f of flakesRef.current) {
        const fall = 0.45 + f.r * 0.12;
        f.vy += (fall - f.vy) * 0.025 * dt;
        f.vx += (0 - f.vx) * 0.03 * dt;
        f.x += (f.vx + Math.sin(t * 1.4 + f.phase) * 0.35) * dt;
        f.y += f.vy * dt;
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

      // 친구들: 흔들면 날아올랐다가 천천히 내려앉아요
      const n = shownRef.current;
      for (let i = 0; i < n; i++) {
        const el = charmEls.current[i];
        if (!el) continue;
        const tgt = restPos(i, moundRef.current);
        let s = charmStates.current[i];
        if (!s) {
          s = { x: tgt.x, y: tgt.y, vx: 0, vy: 0, rot: tgt.rot, vr: 0, phase: i * 1.7 };
          charmStates.current[i] = s;
        }

        const settled = s.y <= tgt.y + 0.01 && Math.abs(s.vy) < 0.12;
        if (settled) {
          s.y = tgt.y;
          s.vy = 0;
          s.vx = 0;
          s.x += (tgt.x - s.x) * 0.06 * dt;
          s.rot += (tgt.rot - s.rot) * 0.1 * dt;
          s.vr = 0;
        } else {
          s.vy -= 0.045 * dt;
          if (s.vy < -0.22) s.vy = -0.22; // 눈처럼 천천히 떨어져요
          s.vx += Math.sin(t * 2 + s.phase) * 0.012 * dt;
          s.vx *= Math.pow(0.985, dt);
          s.vy *= Math.pow(0.995, dt);
          s.vr *= Math.pow(0.99, dt);
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.rot += s.vr * dt;
          s.x += (tgt.x - s.x) * 0.004 * dt;

          // 유리 벽에 부딪히면 튕겨요
          const cx = s.x - 50;
          const cy = s.y + CHARM_W / 2 - 50;
          const d = Math.hypot(cx, cy);
          const lim = 40;
          if (d > lim) {
            const nx = cx / d;
            const ny = cy / d;
            s.x -= nx * (d - lim);
            s.y -= ny * (d - lim);
            const dot = s.vx * nx + s.vy * ny;
            if (dot > 0) {
              s.vx -= 1.6 * dot * nx;
              s.vy -= 1.6 * dot * ny;
            }
          }
          // 바닥(눈)에 닿으면 살짝 튀고 앉아요
          if (s.y <= tgt.y) {
            s.y = tgt.y;
            s.vy = s.vy < -0.1 ? -s.vy * 0.3 : 0;
            s.vx *= 0.6;
          }
        }
        // 눈 더미가 높아지면 같이 올라가요
        if (s.y < tgt.y) s.y = tgt.y;

        el.style.left = `${(s.x - CHARM_W / 2).toFixed(2)}%`;
        el.style.bottom = `${s.y.toFixed(2)}%`;
        const inner = el.firstElementChild as HTMLElement | null;
        if (inner) inner.style.transform = `rotate(${s.rot.toFixed(1)}deg)`;
      }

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
          const r = restPos(i, moundH);
          return (
            <div
              key={i}
              ref={(el) => {
                charmEls.current[i] = el;
              }}
              className="animate-drop absolute"
              style={{
                width: `${CHARM_W}%`,
                left: `${r.x - CHARM_W / 2}%`,
                bottom: `${r.y}%`,
                animationDelay: `${Math.min(i, 12) * 40}ms`,
              }}
            >
              <div style={{ transform: `rotate(${r.rot}deg)` }}>
                <CharmArt kind={i % CHARM_COUNT} className="block w-full drop-shadow-sm" />
              </div>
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
