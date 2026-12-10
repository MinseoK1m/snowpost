import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { OBJECTS, type ObjectDef } from "@/lib/objects";

export const OG_SIZE = { width: 1200, height: 630 };

async function loadFonts() {
  const dir = path.join(process.cwd(), "src/assets/fonts");
  const [korean, latin] = await Promise.all([
    readFile(path.join(dir, "jua-korean.woff")),
    readFile(path.join(dir, "jua-latin.woff")),
  ]);
  const toBuf = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
  return [
    { name: "Jua", data: toBuf(korean), weight: 400 as const, style: "normal" as const },
    { name: "Jua", data: toBuf(latin), weight: 400 as const, style: "normal" as const },
  ];
}

// 카톡·SNS 공유 카드 (1200x630)
export async function renderCard({
  def = OBJECTS[0],
  title,
  subtitle,
}: {
  def?: ObjectDef;
  title: string[]; // 줄 단위로 나눠서 넘겨요 (글자가 중간에 끊기지 않게)
  subtitle: string[];
}) {
  const { palette } = def;
  // 가장 긴 줄이 오른쪽 영역(약 540px)에 들어가도록 글자 크기를 맞춰요
  const longest = Math.max(...title.map((l) => l.length), 1);
  const titleSize = Math.max(40, Math.min(title.length > 2 ? 72 : 84, Math.floor(540 / (longest * 0.98))));
  const fonts = await loadFonts();
  const flakes = [
    [90, 70, 14], [210, 150, 9], [60, 300, 11], [330, 60, 8], [420, 200, 12],
    [140, 420, 8], [380, 330, 10], [250, 40, 7], [450, 420, 9], [40, 520, 10],
    [520, 110, 8], [300, 250, 6],
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background: palette.page,
          fontFamily: "Jua",
          color: palette.ink,
          position: "relative",
        }}
      >
        {/* 스노우볼 */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginLeft: 90,
          }}
        >
          <div
            style={{
              width: 420,
              height: 420,
              borderRadius: 420,
              border: "10px solid rgba(255,255,255,0.95)",
              background: `linear-gradient(180deg, ${palette.sky1}, ${palette.sky2})`,
              display: "flex",
              position: "relative",
              overflow: "hidden",
              boxShadow: "0 24px 50px rgba(30,50,90,0.2)",
            }}
          >
            {flakes.map(([x, y, s], i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  width: s,
                  height: s,
                  borderRadius: s,
                  background: "#fff",
                  opacity: 0.85,
                }}
              />
            ))}
            <div
              style={{
                position: "absolute",
                left: -60,
                bottom: -80,
                width: 540,
                height: 190,
                borderRadius: 540,
                background: palette.snow,
              }}
            />
            <svg
              width="250"
              height="250"
              viewBox="0 0 100 100"
              style={{ position: "absolute", left: 85, bottom: 36 }}
            >
              {def.art}
            </svg>
            <div
              style={{
                position: "absolute",
                left: 64,
                top: 40,
                width: 84,
                height: 44,
                borderRadius: 44,
                background: "rgba(255,255,255,0.6)",
                transform: "rotate(-35deg)",
              }}
            />
          </div>
          <div
            style={{
              width: 300,
              height: 40,
              marginTop: -14,
              borderRadius: "8px 8px 24px 24px",
              background: palette.base,
            }}
          />
        </div>

        {/* 글 */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginLeft: 70,
            flex: 1,
            paddingRight: 70,
          }}
        >
          <div style={{ fontSize: 34, opacity: 0.7, display: "flex" }}>소복소복 눈꽃 우체국</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 18 }}>
            {title.map((line, i) => (
              <div key={i} style={{ fontSize: titleSize, lineHeight: 1.15, display: "flex" }}>
                {line}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 28, opacity: 0.85 }}>
            {subtitle.map((line, i) => (
              <div key={i} style={{ fontSize: 34, lineHeight: 1.35, display: "flex" }}>
                {line}
              </div>
            ))}
          </div>
          <div
            style={{
              marginTop: 40,
              display: "flex",
              alignSelf: "flex-start",
              background: palette.accent,
              color: "#fff",
              fontSize: 32,
              padding: "14px 34px",
              borderRadius: 40,
            }}
          >
            12월 25일에 배달돼요
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
