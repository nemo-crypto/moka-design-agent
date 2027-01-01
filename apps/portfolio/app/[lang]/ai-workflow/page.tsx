import { SkillMap } from "./skill-map";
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
      <section id="skills">
        <code>02 / SKILLS</code>
        <h2>
          {en ? "Design skills" : "设计技能"} <sup>{count}</sup>
        </h2>
        <SkillMap en={en} />
        <p>
          {en
            ? "Hover over a bubble or tap it to read about the skill."
            : "鼠标悬停或点按气泡，可查看技能说明。"}
        </p>
        <Explorer en={en} />
      </section>
      <SourcePreview en={en} />
    </main>
  );
}
