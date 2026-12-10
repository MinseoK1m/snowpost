import type { ReactNode } from "react";

const INK = "#4a3030";

function Face({ cx, cy, gap = 4.2 }: { cx: number; cy: number; gap?: number }) {
  return (
    <>
      <circle cx={cx - gap} cy={cy} r="1.5" fill={INK} />
      <circle cx={cx + gap} cy={cy} r="1.5" fill={INK} />
      <circle cx={cx - gap - 2.2} cy={cy + 3} r="2" fill="#ff8fa8" opacity="0.55" />
      <circle cx={cx + gap + 2.2} cy={cy + 3} r="2" fill="#ff8fa8" opacity="0.55" />
      <path
        d={`M${cx - 1.6} ${cy + 2.6} q1.6 1.8 3.2 0`}
        fill="none"
        stroke={INK}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </>
  );
}

const CHARMS: ReactNode[] = [
  // 선물상자
  <>
    <rect x="7" y="18" width="26" height="18" rx="3" fill="#e0526a" />
    <rect x="5" y="13" width="30" height="7" rx="2" fill="#ee6f84" />
    <rect x="18" y="13" width="4" height="23" fill="#ffe9a8" />
    <ellipse cx="14.5" cy="10" rx="5" ry="3.4" fill="#ffe9a8" />
    <ellipse cx="25.5" cy="10" rx="5" ry="3.4" fill="#ffe9a8" />
    <circle cx="20" cy="11" r="2.4" fill="#f5c542" />
    <Face cx={20} cy={27} gap={7} />
  </>,
  // 별
  <>
    <polygon
      points="20,3 25.2,14.8 38,16 28.4,24.6 31.2,37 20,30.5 8.8,37 11.6,24.6 2,16 14.8,14.8"
      fill="#ffd34d"
      stroke="#f0b429"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <Face cx={20} cy={21} />
  </>,
  // 하트
  <>
    <path
      d="M20 35 C6 26 3 16 9 11 C13 8 18 10 20 14 C22 10 27 8 31 11 C37 16 34 26 20 35 Z"
      fill="#ff7a9c"
      stroke="#e85a82"
      strokeWidth="1.2"
    />
    <Face cx={20} cy={19} />
  </>,
  // 방울
  <>
    <circle cx="20" cy="5" r="2.2" fill="#e0a82a" />
    <path
      d="M20 6 C12 6 9 13 9 20 L9 27 L6 31 L34 31 L31 27 L31 20 C31 13 28 6 20 6 Z"
      fill="#ffcf4a"
      stroke="#e0a82a"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <circle cx="20" cy="34" r="3" fill="#e0a82a" />
    <Face cx={20} cy={20} />
  </>,
  // 진저브레드맨
  <>
    <rect x="4" y="17" width="12" height="6" rx="3" fill="#c98a52" />
    <rect x="24" y="17" width="12" height="6" rx="3" fill="#c98a52" />
    <rect x="12" y="29" width="7" height="9" rx="3.2" fill="#c98a52" />
    <rect x="21" y="29" width="7" height="9" rx="3.2" fill="#c98a52" />
    <rect x="12" y="15" width="16" height="17" rx="6" fill="#d9a066" />
    <circle cx="20" cy="10" r="8" fill="#d9a066" />
    <circle cx="20" cy="23" r="1.6" fill="#fff" />
    <circle cx="20" cy="28" r="1.6" fill="#fff" />
    <Face cx={20} cy={9} gap={3.6} />
  </>,
  // 벙어리장갑
  <>
    <path d="M12 36 L12 18 C12 10 16 5 21 5 C26 5 29 10 29 17 L29 36 Z" fill="#6fb1ff" stroke="#4a8fe0" strokeWidth="1.2" />
    <ellipse cx="10" cy="22" rx="4.5" ry="6" fill="#6fb1ff" stroke="#4a8fe0" strokeWidth="1.2" />
    <rect x="11" y="30" width="19" height="7" rx="2.5" fill="#fff" stroke="#d6e4f5" strokeWidth="1.2" />
    <Face cx={20.5} cy={17} />
  </>,
  // 펭귄
  <>
    <ellipse cx="7" cy="24" rx="3.6" ry="8" fill="#3b4a6b" transform="rotate(-14 7 24)" />
    <ellipse cx="33" cy="24" rx="3.6" ry="8" fill="#3b4a6b" transform="rotate(14 33 24)" />
    <ellipse cx="20" cy="22" rx="13" ry="16" fill="#3b4a6b" />
    <ellipse cx="20" cy="26" rx="8.5" ry="11" fill="#fff" />
    <polygon points="17,19 23,19 20,23" fill="#ff9f43" />
    <ellipse cx="14" cy="37.5" rx="5" ry="2.4" fill="#ff9f43" />
    <ellipse cx="26" cy="37.5" rx="5" ry="2.4" fill="#ff9f43" />
    <circle cx="14.5" cy="15" r="2.2" fill="#fff" />
    <circle cx="25.5" cy="15" r="2.2" fill="#fff" />
    <circle cx="14.8" cy="15.2" r="1.1" fill={INK} />
    <circle cx="25.2" cy="15.2" r="1.1" fill={INK} />
    <circle cx="10.5" cy="19.5" r="2" fill="#ff8fa8" opacity="0.6" />
    <circle cx="29.5" cy="19.5" r="2" fill="#ff8fa8" opacity="0.6" />
  </>,
];

export const CHARM_COUNT = CHARMS.length;

export function CharmArt({ kind, className }: { kind: number; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      {CHARMS[kind % CHARMS.length]}
    </svg>
  );
}
