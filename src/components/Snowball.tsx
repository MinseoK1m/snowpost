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
  freq: number; // 좌우로 살랑이는 속도
  amp: number; // 좌우로 살랑이는 폭
  near: boolean; // 가까이 있는 큰 눈송이(앞쪽)인지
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
const FAR_FLAKES = 90;
const NEAR_FLAKES = 32;
const MAX_SHOWN = 30;
const CHARM_W = 11; // 친구 한 명의 너비(%)

function makeFlake(near: boolean, spread = true): Flake {
  const r = near ? 3.5 + Math.random() * 3.5 : 1.2 + Math.random() * 2.4;
  return {
    x: Math.random() * SIZE,
    y: spread ? Math.random() * SIZE : -12 - Math.random() * 60,
    r,
    vx: 0,
    vy: 0,
    phase: Math.random() * Math.PI * 2,
    freq: 0.9 + Math.random() * 1.6,
    amp: near ? 0.5 + Math.random() * 0.5 : 0.2 + Math.random() * 0.35,
    near,
  };
}

function rnd(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

// 눈 위에 앉아 있을 자리 (i번째 친구)
// 눈 표면 높이(%): 가운데가 봉긋하고 곳곳이 울퉁불퉁해요
function surfaceH(x: number, m: number) {
  return (
    m -
    0.003 * (x - 50) ** 2 +
    2.2 * Math.sin(x * 0.14 + 1) +
    1.5 * Math.sin(x * 0.33 + 2) +
    1
  );
}

function groundPath(m: number, scale: number, wave: number) {
  let d = "M-60 200";
  for (let x = -60; x <= 160; x += 2) {
    const h = surfaceH(x, m) * scale + wave * Math.sin(x * 0.21 + 4);
    d += ` L${x} ${(100 - h).toFixed(1)}`;
  }
  return d + " L160 200 Z";
}

// i번째 친구가 x 위치에서 앉는 높이
function floorY(i: number, x: number, moundH: number) {
  return Math.round((1 + rnd(i * 3 + 2) * Math.max(2, surfaceH(x, moundH) - 9)) * 10) / 10;
}

function restPos(i: number, moundH: number) {
  const x = Math.round((50 + (rnd(i * 3 + 1) * 2 - 1) * 33) * 10) / 10;
  const y = floorY(i, x, moundH);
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
  const frontCanvasRef = useRef<HTMLCanvasElement>(null);
  const turbRef = useRef(0);
  const sceneRef = useRef<HTMLDivElement>(null);
  const tiltTarget = useRef(0);
  const gravRef = useRef({ x: 0, y: 9.8, z: 0 });
  const tiltNow = useRef(0);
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
    // 눈이 한꺼번에 솟구쳤다가 소용돌이치며 천천히 가라앉아요
    turbRef.current = Math.min(1.6, 1 * power);
    for (const f of flakesRef.current) {
      f.vx += (Math.random() - 0.5) * 6 * power;
      f.vy -= (1.5 + Math.random() * 6) * power * (f.near ? 1.2 : 0.8);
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
    const back = canvasRef.current;
    const front = frontCanvasRef.current;
    if (!back || !front) return;
    const bctx = back.getContext("2d");
    const fctx = front.getContext("2d");
    if (!bctx || !fctx) return;

    flakesRef.current = [
      ...Array.from({ length: FAR_FLAKES }, () => makeFlake(false)),
      ...Array.from({ length: NEAR_FLAKES }, () => makeFlake(true)),
    ];
    let raf = 0;
    let t = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(2.5, (now - last) / 16.67);
      last = now;
      t += 0.016 * dt;

      // 폰을 기울이면 눈바닥이 항상 수평을 유지해요
      tiltNow.current += (tiltTarget.current - tiltNow.current) * 0.08 * dt;
      if (sceneRef.current) {
        sceneRef.current.style.transform = `rotate(${tiltNow.current.toFixed(2)}deg)`;
      }

      // 흔든 뒤 한동안 이어지는 소용돌이(점점 잦아들어요)
      const turb = turbRef.current;
      turbRef.current = turb > 0.01 ? turb * Math.pow(0.992, dt) : 0;
      const wind = Math.sin(t * 0.25) * 0.28 + Math.sin(t * 0.7) * 0.1;

      bctx.clearRect(0, 0, SIZE, SIZE);
      fctx.clearRect(0, 0, SIZE, SIZE);
      const color = snowColorRef.current;
      bctx.fillStyle = color;
      fctx.fillStyle = color;

      for (const f of flakesRef.current) {
        const fall = f.near ? 0.85 + f.r * 0.08 : 0.3 + f.r * 0.12;
        f.vy += (fall - f.vy) * 0.012 * dt;
        f.vx += ((f.near ? wind * 1.5 : wind) - f.vx) * 0.015 * dt;

        if (turb > 0.02) {
          const dx = f.x - SIZE / 2;
          const dy = f.y - SIZE / 2;
          const d = Math.hypot(dx, dy) + 1;
          f.vx += (-dy / d) * turb * 0.32 * dt;
          f.vy += (dx / d) * turb * 0.32 * dt - turb * 0.07 * dt;
        }

        f.x += (f.vx + Math.sin(t * f.freq + f.phase) * f.amp * (1 + turb * 3)) * dt;
        f.y += f.vy * dt;

        if (f.y > SIZE * 0.93) Object.assign(f, makeFlake(f.near, false));
        if (f.x < -12) f.x = SIZE + 12;
        if (f.x > SIZE + 12) f.x = -12;

        const ctx = f.near ? fctx : bctx;
        ctx.globalAlpha = f.near ? 0.88 : 0.4 + f.r / 9;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      bctx.globalAlpha = 1;
      fctx.globalAlpha = 1;

      // 친구들: 흔들면 날아올랐다가 천천히 내려앉아요
      const n = shownRef.current;
      for (let i = 0; i < n; i++) {
        const el = charmEls.current[i];
        if (!el) continue;
        let s = charmStates.current[i];
        if (!s) {
          const home = restPos(i, moundRef.current);
          s = { x: home.x, y: home.y, vx: 0, vy: 0, rot: home.rot, vr: 0, phase: i * 1.7 };
          charmStates.current[i] = s;
        }
        // 착지한 자리(지금 x 위치의 눈 표면)가 바닥이에요. 원래 자리로 돌아가지 않아요.
        const tgt = { y: floorY(i, s.x, moundRef.current) };

        const settled = s.y <= tgt.y + 0.01 && Math.abs(s.vy) < 0.12;
        if (settled) {
          s.y = tgt.y;
          s.vy = 0;
          s.vx = 0;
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
      if (g > 24) {
        shake(Math.min(1.8, g / 24));
        return;
      }
      // 중력 방향만 남기도록 센서 값을 천천히 따라가게(저역 필터) 해요
      const gv = gravRef.current;
      gv.x += ((a.x ?? 0) - gv.x) * 0.06;
      gv.y += ((a.y ?? 0) - gv.y) * 0.06;
      gv.z += ((a.z ?? 0) - gv.z) * 0.06;
      const gl = Math.hypot(gv.x, gv.y, gv.z);
      // 폰이 거의 세워져 있을 때만 기울기를 반영해요 (눕히거나 뒤집으면 무시)
      if (gl > 6 && gv.y > 3.5 && Math.abs(gv.z) < gl * 0.8) {
        const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
        let ang = (Math.atan2(gv.x, gv.y) * 180) / Math.PI;
        if (ios) ang = -ang;
        if (Math.abs(ang) < 4) ang = 0; // 작은 흔들림은 무시
        tiltTarget.current = Math.max(-35, Math.min(35, ang));
      } else {
        tiltTarget.current = 0;
      }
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
        <div ref={sceneRef} className="absolute inset-0 will-change-transform">
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          className="absolute inset-0 h-full w-full"
        />
        {/* 먼 눈언덕 */}
        <svg
          viewBox="-60 0 220 200"
          preserveAspectRatio="none"
          className="absolute left-[-60%] top-0 h-[200%] w-[220%]"
          aria-hidden="true"
        >
          <path
            d={groundPath(moundH, 1, 0)}
            style={{ fill: `color-mix(in srgb, ${palette.snow} 82%, ${palette.sky2})` }}
            className="transition-[fill] duration-700"
          />
        </svg>
        <ObjectArt
          def={def}
          className="absolute left-1/2 w-[44%] -translate-x-1/2 drop-shadow-sm transition-[bottom] duration-700"
          style={{ bottom: `${objBottom}%` }}
        />
        {/* 앞쪽 눈언덕: 오브제의 발이 눈에 살짝 묻혀요 */}
        <svg
          viewBox="-60 0 220 200"
          preserveAspectRatio="none"
          className="absolute left-[-60%] top-0 h-[200%] w-[220%]"
          aria-hidden="true"
        >
          <path
            d={groundPath(moundH * 0.45, 0.62, 1.4)}
            style={{ fill: palette.snow }}
            className="transition-[fill] duration-700"
          />
        </svg>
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
        <canvas
          ref={frontCanvasRef}
          width={SIZE}
          height={SIZE}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        </div>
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
