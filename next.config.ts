import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "static.markaz.app", pathname: "/**" },
    ],
  },
};

export default nextConfig;
