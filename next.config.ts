import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // الـ proxy تم نقله لـ app/api-proxy/[...path]/route.ts
  // عشان يشتغل صح على Vercel بدل الـ rewrites
};

export default nextConfig;
