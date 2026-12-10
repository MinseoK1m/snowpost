import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 직접 운영하는 서버로 배포할 때(DEPLOY_TARGET=server)만 독립 실행 폴더로 빌드해요
  output: process.env.DEPLOY_TARGET === "server" ? "standalone" : undefined,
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
