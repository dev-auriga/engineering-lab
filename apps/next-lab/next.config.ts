import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: ["@lab/feature-items", "@lab/contracts","@lab/api-client"],
};

export default nextConfig;
