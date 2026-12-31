import type { NextConfig } from "next";
const config: NextConfig = {
  // 保留目录末尾的斜线，让静态页面的相对资源指向同一目录。
  skipTrailingSlashRedirect: true,
  async rewrites() {
    const origin = "https://nemo-crypto.github.io/moka-design-agent";
    const assets = [
      "motion-studio",
      "design-system",
      "brand",
      "examples",
      "skills/moka-interaction-design/references",
    ].map((dir) => ({
      source: `/${dir}/:path*`,
      destination: `${origin}/${dir}/:path*`,
    }));
    const pages = [
      "motion-studio",
      "design-system",
      "design-system/catalog",
      "examples/wallet",
    ];
    return [
      ...pages.map((dir) => ({
        source: `/${dir}/`,
        destination: `${origin}/${dir}/index.html`,
      })),
      ...assets,
    ];
  },
  async redirects() {
    return [{ source: "/", destination: "/zh", permanent: false }];
  },
  turbopack: { root: process.cwd() },
  devIndicators: false,
};
export default config;
