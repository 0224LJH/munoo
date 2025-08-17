import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: false,
  images: {
    unoptimized: true,
    domains: ["i13a508.p.ssafy.io"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.kopis.or.kr",
      },
    ],
  },
  output: "standalone", // 정적 사이트 생성을 위한 설정 제거
  async headers() {
    return [
      {
        source: '/api/file/image/:slug*',
        headers:[
          { key: 'Cache-Control', value: 'private, max-age=31536000, s-maxage=60' },
        ],
      },
    ];
  },
};

export default nextConfig;
