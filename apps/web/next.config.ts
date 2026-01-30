import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Explicitly configure transpilation for our packages
  transpilePackages: ['@veo/types', '@veo/api-client'],
};

export default nextConfig;
