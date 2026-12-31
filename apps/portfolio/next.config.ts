import type { NextConfig } from "next";
const config: NextConfig = {
  async redirects() {
    return [{ source: "/", destination: "/zh", permanent: false }];
  },
  turbopack: { root: process.cwd() },
  devIndicators: false,
};
export default config;
