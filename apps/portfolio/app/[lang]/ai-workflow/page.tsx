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
          {en ? "Workflow skills" : "功能全览"} <sup>{count}</sup>
        </h2>
        <p>
          {en
            ? "Hover or tap a bubble to see what each design skill delivers."
            : "悬停或点按气泡，看看每项技能能帮你完成哪些设计任务。"}
        </p>
        <Explorer en={en} />
      </section>
      <SourcePreview en={en} />
    </main>
  );
}
