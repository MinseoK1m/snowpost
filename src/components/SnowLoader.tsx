import type { CSSProperties } from "react";

const DOTS = [
  { left: 12, size: 6, d: 2.6, delay: 0 },
  { left: 24, size: 4, d: 2.1, delay: 0.7 },
  { left: 36, size: 7, d: 2.9, delay: 0.3 },
  { left: 48, size: 4, d: 2.3, delay: 1.2 },
  { left: 58, size: 6, d: 2.7, delay: 0.5 },
  { left: 70, size: 4, d: 2.2, delay: 1.5 },
  { left: 18, size: 5, d: 2.5, delay: 1.7 },
  { left: 64, size: 7, d: 3, delay: 1 },
  { left: 80, size: 5, d: 2.4, delay: 0.2 },
  { left: 42, size: 5, d: 2.8, delay: 1.9 },
  { left: 8, size: 4, d: 2.2, delay: 1.1 },
  { left: 88, size: 4, d: 2.6, delay: 0.9 },
];

// 페이지를 불러오는 동안 보이는 귀여운 눈 내리는 스노우볼
export default function SnowLoader({ label = "소복소복 눈이 내리는 중" }: { label?: string }) {
  return (
    <div
      className="grid min-h-screen place-items-center px-6"
      style={{ background: "#eaf3fb", color: "#2c3e5a" }}
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center">
        <div className="animate-bob">
          <div
            className="relative h-28 w-28 overflow-hidden rounded-full border-[5px] border-white/90 shadow-[inset_0_-10px_20px_rgba(0,0,0,0.07),0_14px_28px_rgba(60,90,130,0.18)]"
            style={{ background: "linear-gradient(180deg, #cfe5f8, #a9cdee)" }}
          >
            {DOTS.map((d, i) => (
              <span
                key={i}
                className="snow-dot absolute top-0 rounded-full bg-white"
                style={
                  {
                    left: `${d.left}%`,
                    width: d.size,
                    height: d.size,
                    "--d": `${d.d}s`,
                    "--delay": `${d.delay}s`,
                  } as CSSProperties
                }
              />
            ))}
            <div className="absolute -bottom-3 left-[-10%] h-9 w-[120%] rounded-[50%] bg-white" />
            <div className="absolute left-[16%] top-[10%] h-[14%] w-[22%] -rotate-[35deg] rounded-full bg-white/60 blur-[2px]" />
          </div>
          <div className="mx-auto -mt-2 h-4 w-24 rounded-b-2xl rounded-t-md bg-[#5b7fb3]" />
        </div>
        <p className="font-display mt-6 text-lg">
          {label}
          <span className="loading-dot" style={{ animationDelay: "0s" }}>.</span>
          <span className="loading-dot" style={{ animationDelay: "0.2s" }}>.</span>
          <span className="loading-dot" style={{ animationDelay: "0.4s" }}>.</span>
        </p>
      </div>
    </div>
  );
}

// 버튼 안에서 쓰는 작은 눈꽃 아이콘
export function SnowSpinner({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`animate-spin-slow inline-block h-[1.1em] w-[1.1em] align-[-0.15em] ${className}`}
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none">
        <path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6" />
        <path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5" />
      </g>
    </svg>
  );
}
