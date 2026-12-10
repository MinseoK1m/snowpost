import type { Metadata } from "next";
import { Gowun_Dodum, Jua } from "next/font/google";
import "./globals.css";
import SoundToggle from "@/components/SoundToggle";

const jua = Jua({
  variable: "--font-jua",
  weight: "400",
  subsets: ["latin"],
  preload: false,
});

const dodum = Gowun_Dodum({
  variable: "--font-dodum",
  weight: "400",
  subsets: ["latin"],
  preload: false,
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://snowpost.netlify.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "소복소복 눈꽃 우체국",
  description: "올해 못 한 말, 여기 두고 가. 친구들의 한마디를 12월 25일에 열어봐요.",
  openGraph: {
    title: "올해 못 한 말, 여기 두고 가",
    description: "소복소복 눈꽃 우체국 · 친구들의 한마디를 12월 25일에 열어봐요.",
    siteName: "소복소복 눈꽃 우체국",
    locale: "ko_KR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${jua.variable} ${dodum.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        {children}
        <SoundToggle />
      </body>
    </html>
  );
}
