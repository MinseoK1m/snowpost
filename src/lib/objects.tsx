import type { ReactNode } from "react";

export type Palette = {
  sky1: string; // 스노우볼 안쪽 위
  sky2: string; // 스노우볼 안쪽 아래
  snow: string; // 눈송이·눈 쌓인 바닥
  base: string; // 스노우볼 받침대
  page: string; // 페이지 배경
  ink: string; // 글자색
  accent: string; // 포인트(선택 링 등)
};

export type ObjectDef = {
  id: string;
  label: string;
  palette: Palette;
  art: ReactNode;
};

export const OBJECTS: ObjectDef[] = [
  {
    id: "snowman",
    label: "눈사람",
    palette: {
      sky1: "#e4f3ff",
      sky2: "#a9d3f5",
      snow: "#ffffff",
      base: "#5b7fb5",
      page: "#eef7ff",
      ink: "#23406b",
      accent: "#5b7fb5",
    },
    art: (
      <g className="obj-breathe" style={{ transformOrigin: "50px 94px" }}>
        <circle cx="50" cy="73" r="21" fill="#fff" stroke="#cfe3f5" strokeWidth="1.2" />
        <circle cx="50" cy="44" r="16" fill="#fff" stroke="#cfe3f5" strokeWidth="1.2" />
        <circle className="obj-blink" cx="44" cy="41" r="2" fill="#3a3a4a" />
        <circle className="obj-blink" cx="56" cy="41" r="2" fill="#3a3a4a" />
        <circle cx="40" cy="46" r="2.6" fill="#ffb3c1" opacity=".55" />
        <circle cx="60" cy="46" r="2.6" fill="#ffb3c1" opacity=".55" />
        <polygon points="50,45 64,48 50,50" fill="#f28c38" />
        <rect x="35" y="55" width="30" height="7" rx="3.5" fill="#e0526a" />
        <rect
          className="obj-scarf"
          style={{ transformOrigin: "59.5px 58px" }}
          x="56"
          y="58"
          width="7"
          height="14"
          rx="3"
          fill="#e0526a"
        />
        <circle cx="50" cy="72" r="2" fill="#3a3a4a" />
        <circle cx="50" cy="81" r="2" fill="#3a3a4a" />
      </g>
    ),
  },
  {
    id: "tree",
    label: "트리",
    palette: {
      sky1: "#dff5e8",
      sky2: "#8fd1ac",
      snow: "#ffffff",
      base: "#9a6b3d",
      page: "#eefaf2",
      ink: "#1f5a3b",
      accent: "#2f8f5b",
    },
    art: (
      <g className="obj-hop">
        {/* 다리: 몸통 뒤에서 번갈아 걸어요 */}
        <g className="obj-leg-a" style={{ transformOrigin: "43px 83px" }}>
          <line x1="43" y1="83" x2="43" y2="94" stroke="#7a4f32" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="42" cy="95.2" rx="4" ry="2" fill="#5a3a22" />
        </g>
        <g className="obj-leg-b" style={{ transformOrigin: "57px 83px" }}>
          <line x1="57" y1="83" x2="57" y2="94" stroke="#7a4f32" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="58" cy="95.2" rx="4" ry="2" fill="#5a3a22" />
        </g>
        {/* 팔: 몸통 옆에서 신나게 흔들어요 */}
        <g className="obj-arm-l" style={{ transformOrigin: "33px 64px" }}>
          <line x1="33" y1="64" x2="14" y2="58" stroke="#7a4f32" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="13" cy="57.5" r="2.6" fill="#7a4f32" />
        </g>
        <g className="obj-arm-r" style={{ transformOrigin: "67px 64px" }}>
          <line x1="67" y1="64" x2="86" y2="58" stroke="#7a4f32" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="87" cy="57.5" r="2.6" fill="#7a4f32" />
        </g>
        <polygon points="50,16 70,44 30,44" fill="#3aa56b" />
        <polygon points="50,32 77,66 23,66" fill="#2f8f5b" />
        <polygon points="50,48 84,87 16,87" fill="#267a4d" />
        <polygon
          className="obj-twinkle"
          points="50,6 53,13 60,13 54.5,17.5 56.5,24.5 50,20.5 43.5,24.5 45.5,17.5 40,13 47,13"
          fill="#ffd34d"
        />
        {/* 얼굴 */}
        <circle className="obj-blink" cx="44.5" cy="52" r="2" fill="#2b2b3a" />
        <circle className="obj-blink" cx="55.5" cy="52" r="2" fill="#2b2b3a" />
        <circle cx="40.5" cy="57" r="2.4" fill="#ff9fb6" opacity=".7" />
        <circle cx="59.5" cy="57" r="2.4" fill="#ff9fb6" opacity=".7" />
        <path d="M46 56.5 q4 4 8 0" fill="none" stroke="#2b2b3a" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="40" cy="71" r="3" fill="#e0526a" />
        <circle cx="62" cy="70" r="3" fill="#ffd34d" />
        <circle cx="34" cy="81" r="3" fill="#ffd34d" />
        <circle cx="52" cy="79" r="3" fill="#e0526a" />
        <circle cx="68" cy="81" r="3" fill="#e0526a" />
      </g>
    ),
  },
  {
    id: "cat",
    label: "고양이",
    palette: {
      sky1: "#ffe9ef",
      sky2: "#ffb8c9",
      snow: "#fffafa",
      base: "#d4647f",
      page: "#fff1f4",
      ink: "#7a2c43",
      accent: "#d4647f",
    },
    art: (
      <g className="obj-breathe" style={{ transformOrigin: "50px 94px" }}>
        <path
          className="obj-wag"
          style={{ transformOrigin: "70px 88px" }}
          d="M70 88 C90 86 92 66 80 62"
          fill="none"
          stroke="#f2b27a"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <ellipse cx="50" cy="80" rx="22" ry="15" fill="#f2b27a" />
        <g className="obj-ear" style={{ transformOrigin: "42px 40px" }}>
          <polygon points="33,42 36,20 49,34" fill="#f2b27a" />
          <polygon points="36,36 37,27 44,34" fill="#ffc9d6" />
        </g>
        <polygon points="67,42 64,20 51,34" fill="#f2b27a" />
        <polygon points="64,36 63,27 56,34" fill="#ffc9d6" />
        <circle cx="50" cy="52" r="19" fill="#f2b27a" />
        <path d="M40 51 q3.5 -4 7 0" fill="none" stroke="#5a3a2a" strokeWidth="2" strokeLinecap="round" />
        <path d="M53 51 q3.5 -4 7 0" fill="none" stroke="#5a3a2a" strokeWidth="2" strokeLinecap="round" />
        <polygon points="47.5,57 52.5,57 50,60" fill="#e0526a" />
        <path d="M50 60 q-3 4 -6 1 M50 60 q3 4 6 1" fill="none" stroke="#5a3a2a" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="38" cy="58" r="3.2" fill="#ff9fb6" opacity=".6" />
        <circle cx="62" cy="58" r="3.2" fill="#ff9fb6" opacity=".6" />
      </g>
    ),
  },
  {
    id: "house",
    label: "작은 집",
    palette: {
      sky1: "#fff0d2",
      sky2: "#ffbf7a",
      snow: "#fffdf8",
      base: "#b5562f",
      page: "#fff6e8",
      ink: "#703217",
      accent: "#d9763a",
    },
    art: (
      <>
        <circle className="obj-smoke" cx="66" cy="25" r="3.4" fill="#fff" />
        <circle className="obj-smoke" style={{ animationDelay: "1.2s" }} cx="66" cy="25" r="3.4" fill="#fff" />
        <circle className="obj-smoke" style={{ animationDelay: "2.4s" }} cx="66" cy="25" r="3.4" fill="#fff" />
        <rect x="62" y="28" width="9" height="20" fill="#8a5a3b" />
        <rect x="24" y="54" width="52" height="40" rx="2" fill="#fff3e0" />
        <polygon points="16,57 50,24 84,57" fill="#c0583f" />
        <polygon points="16,57 50,24 56,30 24,60" fill="#d4705a" />
        <rect x="44" y="70" width="12" height="24" rx="2" fill="#8a5a3b" />
        <rect className="obj-flicker" x="30" y="64" width="10" height="10" rx="1.5" fill="#ffd770" />
        <rect
          className="obj-flicker"
          style={{ animationDelay: "-1.3s" }}
          x="60"
          y="64"
          width="10"
          height="10"
          rx="1.5"
          fill="#ffd770"
        />
        <circle cx="53.5" cy="83" r="1.2" fill="#ffd770" />
      </>
    ),
  },
  {
    id: "bear",
    label: "곰인형",
    palette: {
      sky1: "#fbf0e0",
      sky2: "#e3c29a",
      snow: "#fffdf9",
      base: "#8b5e3c",
      page: "#fcf5ea",
      ink: "#5a3a22",
      accent: "#a9774f",
    },
    art: (
      <>
        <ellipse cx="50" cy="80" rx="22" ry="15" fill="#b98558" />
        <ellipse cx="50" cy="82" rx="12" ry="9" fill="#e8c9a0" />
        <g className="obj-nod" style={{ transformOrigin: "50px 66px" }}>
          <circle cx="31" cy="33" r="9" fill="#b98558" />
          <circle cx="69" cy="33" r="9" fill="#b98558" />
          <circle cx="31" cy="33" r="4.5" fill="#e8c9a0" />
          <circle cx="69" cy="33" r="4.5" fill="#e8c9a0" />
          <circle cx="50" cy="48" r="20" fill="#b98558" />
          <ellipse cx="50" cy="55" rx="9" ry="7" fill="#e8c9a0" />
          <ellipse cx="50" cy="52" rx="3.4" ry="2.4" fill="#4a2f1f" />
          <circle className="obj-blink" cx="42" cy="44" r="2.2" fill="#4a2f1f" />
          <circle className="obj-blink" cx="58" cy="44" r="2.2" fill="#4a2f1f" />
          <path d="M50 54.5 v3 M46 58 q4 3 8 0" fill="none" stroke="#4a2f1f" strokeWidth="1.3" strokeLinecap="round" />
        </g>
        <polygon points="50,67 38,62 38,72" fill="#e0526a" />
        <polygon points="50,67 62,62 62,72" fill="#e0526a" />
        <circle cx="50" cy="67" r="3" fill="#c13d55" />
      </>
    ),
  },
  {
    id: "moon",
    label: "달",
    palette: {
      sky1: "#4a4aa8",
      sky2: "#1c1a52",
      snow: "#e9e7ff",
      base: "#3c3489",
      page: "#1b1947",
      ink: "#ecebff",
      accent: "#ffd770",
    },
    art: (
      <>
        <mask id="moon-cut">
          <rect width="100" height="100" fill="#fff" />
          <circle cx="64" cy="44" r="24" fill="#000" />
        </mask>
        <g className="obj-rock" style={{ transformOrigin: "46px 58px" }}>
          <circle cx="46" cy="58" r="30" fill="#ffe9a8" mask="url(#moon-cut)" />
        </g>
        <polygon
          className="obj-twinkle"
          points="74,28 76,34 82,34 77,38 79,44 74,40.5 69,44 71,38 66,34 72,34"
          fill="#ffd770"
        />
        <circle className="obj-twinkle" cx="22" cy="30" r="1.8" fill="#ffe9a8" />
        <circle className="obj-twinkle" style={{ animationDelay: "-0.8s" }} cx="84" cy="62" r="1.8" fill="#ffe9a8" />
        <circle className="obj-twinkle" style={{ animationDelay: "-1.6s" }} cx="30" cy="86" r="1.6" fill="#ffe9a8" />
      </>
    ),
  },
];

export function ObjectArt({
  def,
  className,
  style,
}: {
  def: ObjectDef;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      {def.art}
    </svg>
  );
}
