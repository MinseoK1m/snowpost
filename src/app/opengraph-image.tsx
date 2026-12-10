import { renderCard, OG_SIZE } from "@/lib/og";
import { HOME_TITLE } from "@/lib/copy";

export const alt = "소복소복 눈꽃 우체국";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderCard({
    title: [...HOME_TITLE],
    subtitle: ["친구들의 한마디를", "12월 25일에 열어봐요"],
  });
}
