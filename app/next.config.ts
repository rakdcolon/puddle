import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { '/': ['./src/lib/daily/shell.html'] },
  async redirects() {
    return [{ source: '/archive', destination: '/#archive', permanent: false }];
  },
};

export default nextConfig;
