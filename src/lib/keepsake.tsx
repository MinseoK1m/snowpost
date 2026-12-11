import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { Palette } from "@/lib/objects";

export const KEEPSAKE_SIZE = { width: 1080, height: 1350 };

async function loadFonts() {
  const dir = path.join(process.cwd(), "src/assets/fonts");
  const [pen, jua] = await Promise.all([
    readFile(path.join(dir, "NanumPenScript-Regular.ttf")),
    readFile(path.join(dir, "jua-latin.woff")),
  ]);
  const toBuf = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
  return [
    { name: "Pen", data: toBuf(pen), weight: 400 as const, style: "normal" as const },
    { name: "Pen", data: toBuf(jua), weight: 400 as const, style: "normal" as const },
  ];
}

function clip(text: string, max: number) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max).trimEnd()}…` : t;
}

// 편지 하나를 폴라로이드 사진처럼 담은 소장용 이미지 (흰 바탕 + 연필 손글씨)
export async function renderKeepsake({
  body,
  sender,
  dateText,
  photoUrl,
  palette,
}: {
  body: string;
  sender: string;
  dateText: string;
  photoUrl: string | null;
  palette: Palette;
}) {
  const fonts = await loadFonts();
  const pencil = "#5b5b5b";
  const plain = body.replace(/\s+/g, " ").trim();
  const msgSize = plain.length < 40 ? 88 : plain.length < 90 ? 68 : plain.length < 160 ? 56 : plain.length < 260 ? 46 : 38;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          fontFamily: "Pen",
          position: "relative",
        }}
      >
        <div
          style={{
            width: 860,
            display: "flex",
            flexDirection: "column",
            background: "#fefefe",
            padding: "40px 40px 34px",
            border: "1px solid #ececec",
            boxShadow: "0 24px 56px rgba(0,0,0,0.16)",
            transform: "rotate(-1.6deg)",
            position: "relative",
          }}
        >
          {/* 마스킹 테이프 */}
          <div
            style={{
              position: "absolute",
              top: -26,
              left: 330,
              width: 200,
              height: 52,
              background: "rgba(236,214,190,0.85)",
              transform: "rotate(3deg)",
              display: "flex",
            }}
          />

          {/* 사진 칸 */}
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              width={780}
              height={780}
              style={{ width: 780, height: 780, objectFit: "cover", background: "#eee" }}
              alt=""
            />
          ) : (
            <div
              style={{
                width: 780,
                height: 780,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: 56,
                background: `linear-gradient(180deg, ${palette.sky1}, ${palette.sky2})`,
                color: "#4a4a4a",
                fontSize: msgSize,
                lineHeight: 1.3,
              }}
            >
              {clip(body, 380)}
            </div>
          )}

          {/* 연필로 쓴 글씨 */}
          <div style={{ display: "flex", flexDirection: "column", marginTop: 26, color: pencil }}>
            {photoUrl && (
              <div style={{ display: "flex", fontSize: 50, lineHeight: 1.3 }}>{clip(body, 78)}</div>
            )}
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-between",
                marginTop: photoUrl ? 14 : 4,
              }}
            >
              <div style={{ display: "flex", fontSize: 34, opacity: 0.7 }}>{dateText}</div>
              <div style={{ display: "flex", fontSize: 54 }}>- {sender}</div>
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 34,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            fontSize: 30,
            color: "#bdbdbd",
          }}
        >
          소복소복 눈꽃 우체국 · nooklet.kr
        </div>
      </div>
    ),
    { ...KEEPSAKE_SIZE, fonts },
  );
}
