import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 공유 이미지에 쓰는 글꼴 파일이 배포 서버에도 함께 올라가게 해요
  outputFileTracingIncludes: {
    "/**": ["./src/assets/fonts/**"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
