import type { ReactNode } from "react";

// 톤다운된 감성 팔레트 (먼지 낀 장미, 세이지, 크림, 샴페인 골드, 버건디)
const GOLD = "#d9b46c";
const GOLD_L = "#f3e2b3";

const CHARMS: ReactNode[] = [
  // 유리 오너먼트 (더스티 로즈)
  <>
    <defs>
      <radialGradient id="ch-orn" cx="35%" cy="30%" r="80%">
        <stop offset="0" stopColor="#f6d6d6" />
        <stop offset="0.55" stopColor="#dca3a6" />
        <stop offset="1" stopColor="#b9727c" />
      </radialGradient>
    </defs>
    <path d="M20 3 v4" stroke={GOLD} strokeWidth="1.2" strokeLinecap="round" />
    <rect x="16.5" y="6.5" width="7" height="4.5" rx="1.4" fill={GOLD} />
    <circle cx="20" cy="24" r="13" fill="url(#ch-orn)" />
    <path d="M9.5 24.5 C14 29 26 29 30.5 24.5" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.1" strokeLinecap="round" />
    <ellipse cx="14.6" cy="17.5" rx="3.2" ry="5" fill="#fff" opacity="0.5" transform="rotate(25 14.6 17.5)" />
  </>,
  // 리본 선물 (크림 + 세이지 리본)
  <>
    <defs>
      <linearGradient id="ch-gift" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fbf3e4" />
        <stop offset="1" stopColor="#e8d6b8" />
      </linearGradient>
    </defs>
    <rect x="6" y="17" width="28" height="19" rx="2.5" fill="url(#ch-gift)" />
    <rect x="4.5" y="13" width="31" height="6.5" rx="2" fill="#f4e8d2" />
    <rect x="18" y="13" width="4" height="23" fill="#9db39a" />
    <path d="M20 13 C14 4 8 8 12 12 C14 14 18 13.5 20 13 Z" fill="#a9bea5" />
    <path d="M20 13 C26 4 32 8 28 12 C26 14 22 13.5 20 13 Z" fill="#8fa88b" />
    <circle cx="20" cy="13" r="2.2" fill="#7f9a7c" />
  </>,
  // 캔디케인
  <>
    <path
      d="M12 36 V15 C12 7 17 4 22 4 C28 4 31 8 31 13"
      fill="none"
      stroke="#f8f2ea"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M12 36 V15 C12 7 17 4 22 4 C28 4 31 8 31 13"
      fill="none"
      stroke="#b8566a"
      strokeWidth="6"
      strokeLinecap="round"
      strokeDasharray="3.6 4.6"
    />
    <path d="M10 14 C10 8 14 5.5 17 5" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1" strokeLinecap="round" />
  </>,
  // 솔가지
  <>
    <path d="M20 4 V37" stroke="#7a6a52" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M20 8 L9 14 M20 8 L31 14 M20 14 L7 22 M20 14 L33 22 M20 21 L9 30 M20 21 L31 30" stroke="#6f8f6a" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M20 8 L12 12 M20 8 L28 12 M20 14 L11 19 M20 14 L29 19 M20 21 L12 27 M20 21 L28 27" stroke="#9db89a" strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="11" cy="31" r="1.7" fill="#b8566a" />
    <circle cx="29" cy="31" r="1.7" fill="#b8566a" />
    <circle cx="20" cy="31.5" r="1.7" fill="#b8566a" />
  </>,
  // 반짝이 별 (샴페인 골드)
  <>
    <defs>
      <radialGradient id="ch-star" cx="50%" cy="50%" r="60%">
        <stop offset="0" stopColor="#fff6d6" />
        <stop offset="1" stopColor={GOLD} />
      </radialGradient>
    </defs>
    <path d="M20 3 C21.4 14 26 18.6 37 20 C26 21.4 21.4 26 20 37 C18.6 26 14 21.4 3 20 C14 18.6 18.6 14 20 3 Z" fill="url(#ch-star)" />
    <path d="M32 5 C32.4 8 33.6 9.2 36.6 9.6 C33.6 10 32.4 11.2 32 14.2 C31.6 11.2 30.4 10 27.4 9.6 C30.4 9.2 31.6 8 32 5 Z" fill={GOLD_L} />
  </>,
  // 눈꽃
  <>
    <g stroke="#9fbbd8" strokeWidth="1.8" strokeLinecap="round" fill="none">
      <path d="M20 4 V36 M6.1 12 L33.9 28 M6.1 28 L33.9 12" />
      <path d="M16.5 7 L20 10.5 L23.5 7 M16.5 33 L20 29.5 L23.5 33" />
      <path d="M8 17.6 L12.8 16.6 L11.4 12 M32 22.4 L27.2 23.4 L28.6 28" />
      <path d="M8 22.4 L12.8 23.4 L11.4 28 M32 17.6 L27.2 16.6 L28.6 12" />
    </g>
    <circle cx="20" cy="20" r="2.4" fill="#fff" stroke="#9fbbd8" strokeWidth="1.2" />
  </>,
  // 미니 리스
  <>
    <circle cx="20" cy="20" r="12.5" fill="none" stroke="#6f8f6a" strokeWidth="7" />
    <circle cx="20" cy="20" r="12.5" fill="none" stroke="#9db89a" strokeWidth="3" strokeDasharray="2.2 3" />
    <circle cx="11.5" cy="26.5" r="1.9" fill="#b8566a" />
    <circle cx="14.5" cy="29" r="1.9" fill="#b8566a" />
    <circle cx="28" cy="12" r="1.5" fill="#f3e2b3" />
    <path d="M20 31 C16 33 15 38 18 38 C19.5 38 20 35 20 31 Z" fill="#b8566a" />
    <path d="M20 31 C24 33 25 38 22 38 C20.5 38 20 35 20 31 Z" fill="#cf7587" />
    <circle cx="20" cy="31" r="1.8" fill="#a24a5e" />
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
