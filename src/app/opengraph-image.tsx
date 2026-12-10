import { renderCard, OG_SIZE } from "@/lib/og";

export const alt = "소복소복 눈꽃 우체국";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderCard({
    title: ["소복소복", "눈꽃 우체국"],
    subtitle: ["친구에게 12/25에 전달될", "편지를 남겨보세요~"],
  });
}
