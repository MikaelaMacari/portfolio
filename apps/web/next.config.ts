import createNextIntlPlugin from "next-intl/plugin";

import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const regionIntelligenceWebUrl =
  process.env.REGION_INTELLIGENCE_WEB_URL ?? "http://localhost:4200";
const regionIntelligenceApiUrl =
  process.env.REGION_INTELLIGENCE_API_URL ?? "http://localhost:3001";

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/tokens"],
  rewrites() {
    return [
      {
        source: "/region-intelligence/api/:path*",
        destination: `${regionIntelligenceApiUrl}/api/:path*`,
      },
      {
        source: "/region-intelligence/media/:path*",
        destination: `${regionIntelligenceApiUrl}/media/:path*`,
      },
      {
        source: "/region-intelligence",
        destination: `${regionIntelligenceWebUrl}/region-intelligence/`,
      },
      {
        source: "/region-intelligence/:path*",
        destination: `${regionIntelligenceWebUrl}/region-intelligence/:path*`,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
