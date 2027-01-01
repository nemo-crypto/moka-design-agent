import type { MetadataRoute } from "next";
import { projects } from "./data";
import { address, alternates, languages } from "./seo";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    undefined,
    "work" as const,
    "design-tools" as const,
    "libraries" as const,
    ...projects,
    "ai-workflow" as const,
    "vibe-coding" as const,
  ].flatMap((p) =>
    languages.map((lang) => ({
      url: address(lang, p),
      alternates: { languages: alternates(p) },
    })),
  );
}
