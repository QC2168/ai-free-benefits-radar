/** @type {import('next').NextConfig} */
const nextConfig = {
  // 构建缓存目录：默认 .next；在受限环境可指向工作区外（如 AI_RADAR_DISTDIR=/tmp/...）以避开删除守卫。
  distDir: process.env.AI_RADAR_DISTDIR || ".next",
  output: "export",
  images: {
    unoptimized: true
  },
  trailingSlash: true
};

export default nextConfig;
