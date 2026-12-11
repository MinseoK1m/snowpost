import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { Palette } from "@/lib/objects";

export const KEEPSAKE_SIZE = { width: 1080, height: 1350 };

// 느좋체 (디셋, SIL OFL 1.1, Pretendard 기반) — 카드 글씨에 써요
async function loadFonts() {
  const dir = path.join(process.cwd(), "src/assets/fonts");
  const font = await readFile(path.join(dir, "Neujoh-Regular.ttf"));
  const data = font.buffer.slice(font.byteOffset, font.byteOffset + font.byteLength) as ArrayBuffer;
  return [{ name: "Neujoh", data, weight: 400 as const, style: "normal" as const }];
}

function clip(text: string, max: number) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max).trimEnd()}…` : t;
}

// 편지 하나를 Dazz 캠 폴라로이드처럼 담은 소장용 이미지 (흰 바탕, 작은 중앙 정렬 글씨)
export async function renderKeepsake({
  body,
  sender,
  dateText,
  stampText,
  photoUrl,
  palette,
}: {
  body: string;
  sender: string;
  dateText: string;
  stampText: string; // 사진 모서리의 주황 날짜 도장 (예: 26 12 11)
  photoUrl: string | null;
  palette: Palette;
}) {
  const fonts = await loadFonts();
  const ink = "#3d3d3d";
  const plain = body.replace(/\s+/g, " ").trim();
  const msgSize =
    plain.length < 40 ? 64 : plain.length < 90 ? 52 : plain.length < 160 ? 44 : plain.length < 260 ? 37 : 31;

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
          fontFamily: "Neujoh",
          position: "relative",
        }}
      >
        <div
          style={{
            width: 820,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            background: "#fbfaf6",
            padding: "38px 38px 46px",
            border: "1px solid #eeece5",
            boxShadow: "0 16px 38px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.07)",
          }}
        >
          {/* 사진 칸 */}
          <div style={{ width: 744, height: 744, display: "flex", position: "relative" }}>
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                width={744}
                height={744}
                style={{ width: 744, height: 744, objectFit: "cover", background: "#eee" }}
                alt=""
              />
            ) : (
              <div
                style={{
                  width: 744,
                  height: 744,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  padding: 64,
                  background: `linear-gradient(180deg, ${palette.sky1}, ${palette.sky2})`,
                  color: "#3f4656",
                  fontSize: msgSize,
                  lineHeight: 1.45,
                }}
              >
                {clip(body, 380)}
              </div>
            )}
            {/* Dazz 캠 같은 주황색 날짜 도장 */}
            <div
              style={{
                position: "absolute",
                right: 26,
                bottom: 22,
                display: "flex",
                fontSize: 30,
                color: "#f08a24",
                letterSpacing: 2,
              }}
            >
              {stampText}
            </div>
          </div>

          {/* 사진 아래 작은 글씨, 가운데 정렬 */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginTop: 34,
              color: ink,
              textAlign: "center",
            }}
          >
            {photoUrl && (
              <div style={{ display: "flex", fontSize: 30, lineHeight: 1.5, maxWidth: 640 }}>
                {clip(body, 90)}
              </div>
            )}
            <div
              style={{
                display: "flex",
                fontSize: 25,
                marginTop: photoUrl ? 14 : 0,
                opacity: 0.55,
              }}
            >
              {sender} · {dateText}
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 36,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            fontSize: 24,
            color: "#c9c9c9",
            letterSpacing: 1,
          }}
        >
          nooklet.kr
        </div>
      </div>
    ),
    { ...KEEPSAKE_SIZE, fonts },
  );
}
