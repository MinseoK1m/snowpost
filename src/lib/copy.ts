// 서비스 문구를 한곳에서 관리해요 (나중에 바꾸기 쉽게)

export const SERVICE_NAME = "소복소복 눈꽃 우체국";

// 첫 화면(만드는 사람이 보는 화면)
export const HOME_TITLE = ["올해 못 한 말,", "여기 두고 가"] as const;
export const HOME_SUB = "친구들의 한마디를 12월 25일에 열어봐요";

// 친구가 받는 링크 화면
export const LETTER_TITLE = "올해 못 한 말, 여기 두고 가";

// 받침이 있으면 "이", 없으면 "가" (이름 뒤에 붙이는 조사)
export function ga(name: string) {
  const ch = name.trim().slice(-1);
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 === 0 ? "가" : "이";
  return "가";
}

// "민서가 너한테 듣고 싶은 말이 있대"
export function wantsToHear(name: string) {
  return `${name}${ga(name)} 너한테 듣고 싶은 말이 있대`;
}

export function shareText(name: string) {
  return `${wantsToHear(name)}. ${LETTER_TITLE}`;
}
