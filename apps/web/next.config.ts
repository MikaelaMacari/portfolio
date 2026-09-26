import createNextIntlPlugin from "next-intl/plugin";

import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const regionIntelligenceWebUrl =
  process.env.REGION_INTELLIGENCE_WEB_URL ?? "http://localhost:4200";

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/tokens"],
  rewrites() {
    return [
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
