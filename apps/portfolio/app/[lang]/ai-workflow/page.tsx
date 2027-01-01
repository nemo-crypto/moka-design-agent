import { SourcePreview } from "./source-preview";
import { meta, Schema } from "../../seo";
import { groups } from "./catalog";
import { Explorer, Walkthrough } from "./explorer";
import "./workflow.css";
type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang, "ai-workflow");
}
export default async function Workflow({ params }: Props) {
  const { lang } = await params,
    en = lang === "en",
    count = groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <main className="workflow">
      <Schema lang={lang} project="ai-workflow" />
      <Walkthrough en={en} />
      <SourcePreview en={en} />
      <section id="skills">
        <code>03 / SKILLS</code>
        <h2>
          {en ? "Skill pool" : "功能全览"} <sup>{count}</sup>
        </h2>
        <p>
          {en
            ? "Hover or tap a bubble to see what the skill delivers and how to call it in Codex."
            : "悬停或点按气泡，查看每项设计技能的交付内容和 Codex 调用名。"}
        </p>
        <Explorer en={en} />
        <p>
          {en
            ? "Figma edits require a connected tool and write access. Audits need a reachable page or screenshots and a design reference."
            : "写入 Figma 需要连接相应工具并拥有文件编辑权限。走查前请提供可访问的页面或截图，以及用于比对的设计基准。"}
        </p>
      </section>
    </main>
  );
}
