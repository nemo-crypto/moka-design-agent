import path from "node:path";
import type { NextConfig } from "next";
const pages = [
  "motion-studio",
  "design-system",
  "design-system/catalog",
  "examples/wallet",
];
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
    const routes = [
      ...pages.map((dir) => ({
        source: `/${dir}/`,
        destination: `${origin}/${dir}/index.html`,
      })),
      ...assets,
    ];
    // 只在站内保留语言前缀，静态资源沿用原始目录。
    return ["", "/zh", "/en"].flatMap((prefix) =>
      routes.map((route) => ({ ...route, source: prefix + route.source })),
    );
  },
  async redirects() {
    return [
      { source: "/", destination: "/zh", permanent: false },
      ...pages.map((dir) => ({
        source: `/:lang(zh|en)/:folder(${dir}$)`,
        destination: "/:lang/:folder/",
        permanent: false,
      })),
    ];
  },
  turbopack: { root: path.resolve(process.cwd(), "../..") },
  devIndicators: false,
};
export default config;
