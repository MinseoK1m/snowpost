import type { CSSProperties } from "react";

// 편지가 쌓일수록 스노우볼이 점점 꾸며져요 (10통에서 완성, 그 뒤로는 그대로)
// 0: 전구 한 줄 + 소나무 3그루 / 1(3통~): 소나무 5그루 / 2(5통~): 별
// 3(7통~): 따뜻한 빛 + 소나무 7그루 / 4(10통~): 오로라 + 전구 두 번째 줄
export function decorTier(letterCount: number) {
  if (letterCount >= 10) return 4;
  if (letterCount >= 7) return 3;
  if (letterCount >= 5) return 2;
  if (letterCount >= 3) return 1;
  return 0;
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const BULB_COLORS = ["#ffd98a", "#ff9fb0", "#fff2c2", "#a9e0b4", "#ffd98a", "#9fc8ff"];

// 하늘 쪽: 별(5통~), 오로라(10통~)
export function Sky({ tier }: { tier: number }) {
  if (tier < 2) return null;
  const stars = [
    [20, 14, 5], [38, 8, 4], [58, 12, 6], [76, 18, 4], [30, 28, 4], [68, 30, 5], [48, 22, 3], [86, 34, 3],
  ];
  return (
    <>
      {tier >= 4 && (
        <div
          className="animate-aurora pointer-events-none absolute inset-x-0 top-0 h-[55%]"
          style={{
            background:
              "linear-gradient(100deg, rgba(120,255,200,0) 5%, rgba(120,255,200,0.42) 30%, rgba(190,150,255,0.38) 55%, rgba(255,160,210,0.3) 78%, rgba(255,160,210,0) 95%)",
            filter: "blur(14px)",
            maskImage: "linear-gradient(180deg, #000 20%, transparent)",
            WebkitMaskImage: "linear-gradient(180deg, #000 20%, transparent)",
          }}
        />
      )}
      {stars.map(([x, y, s], i) => (
        <span
          key={i}
          className="animate-twinkle pointer-events-none absolute rounded-full bg-white"
          style={
            {
              left: `${x}%`,
              top: `${y}%`,
              width: s,
              height: s,
              boxShadow: "0 0 6px 2px rgba(255,255,255,0.8)",
              "--delay": `${(i * 0.37) % 2.4}s`,
            } as CSSProperties
          }
        />
      ))}
    </>
  );
}

// 눈 언덕 위의 작은 소나무들 (처음 3그루, 3통~ 5그루, 7통~ 7그루)
export function Trees({ tier, surface }: { tier: number; surface: (x: number) => number }) {
  const xs = [14, 28, 72, 86, 36, 64, 50];
  const count = tier >= 3 ? 7 : tier >= 1 ? 5 : 3;
  const order = [0, 2, 3, 1, 5, 4, 6]; // 가장자리부터 채워요
  return (
    <>
      {order.slice(0, count).map((k, i) => {
        const x = xs[k];
        const w = 9 + ((k * 7) % 4);
        return (
          <svg
            key={k}
            viewBox="0 0 20 30"
            className="pointer-events-none absolute"
            style={{
              width: `${w}%`,
              left: `${r1(x - w / 2)}%`,
              bottom: `${r1(surface(x) - 3.5)}%`,
              animationDelay: `${i * 90}ms`,
            }}
            aria-hidden="true"
          >
            <rect x="9" y="24" width="2.4" height="5" fill="#8a6a4d" />
            <polygon points="10,2 16,12 4,12" fill="#6f9a7c" />
            <polygon points="10,8 18,20 2,20" fill="#5f8a6c" />
            <polygon points="10,14 19,27 1,27" fill="#527a5f" />
            <path d="M10 2 L12.6 6 L7.4 6 Z" fill="#fff" opacity="0.9" />
            <path d="M10 8 L14 13 L6 13 Z" fill="#fff" opacity="0.55" />
          </svg>
        );
      })}
    </>
  );
}

// 오브제 주변의 따뜻한 빛 (7통~)
export function Halo({ tier, bottom }: { tier: number; bottom: number }) {
  if (tier < 3) return null;
  return (
    <div
      className="animate-glow pointer-events-none absolute left-[18%] w-[64%] rounded-full"
      style={{
        aspectRatio: "1",
        bottom: `${r1(bottom - 6)}%`,
        background: "radial-gradient(circle, rgba(255,214,140,0.6), rgba(255,214,140,0) 68%)",
      }}
    />
  );
}

function Garland({
  p0,
  c,
  p1,
  seed,
}: {
  p0: [number, number];
  c: [number, number];
  p1: [number, number];
  seed: number;
}) {
  const ts = [0.08, 0.25, 0.42, 0.58, 0.75, 0.92];
  const pt = (t: number): [number, number] => [
    (1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * c[0] + t ** 2 * p1[0],
    (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * c[1] + t ** 2 * p1[1],
  ];
  return (
    <>
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <path
          d={`M${p0[0]} ${p0[1]} Q${c[0]} ${c[1]} ${p1[0]} ${p1[1]}`}
          fill="none"
          stroke="#8b6f4e"
          strokeWidth="0.5"
          opacity="0.85"
        />
      </svg>
      {ts.map((t, i) => {
        const [x, y] = pt(t);
        const color = BULB_COLORS[(i + seed) % BULB_COLORS.length];
        return (
          <span
            key={i}
            className="animate-twinkle pointer-events-none absolute -translate-x-1/2 rounded-full"
            style={
              {
                left: `${r1(x)}%`,
                top: `${r1(y + 0.8)}%`,
                width: 9,
                height: 9,
                background: color,
                boxShadow: `0 0 8px 3px ${color}aa`,
                "--delay": `${((i + seed) * 0.31) % 1.8}s`,
              } as CSSProperties
            }
          />
        );
      })}
    </>
  );
}

// 전구 줄 (처음부터 한 줄, 10통~ 두 줄)
export function Garlands({ tier }: { tier: number }) {
  return (
    <>
      <Garland p0={[9, 27]} c={[50, 47]} p1={[91, 27]} seed={0} />
      {tier >= 4 && <Garland p0={[17, 14]} c={[50, 31]} p1={[83, 14]} seed={3} />}
    </>
  );
}
