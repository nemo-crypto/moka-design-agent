import { meta, Schema } from "../../seo";
import { groups } from "./catalog";
import { Explorer, Walkthrough } from "./explorer";
import "./workflow.css";
type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang, "ai-workflow");
}
const guides = [
  {
    zh: "需求与原型",
    en: "Discovery & prototyping",
    items: [
      ["new-product", "从需求到原型", "New products"],
      ["rehearsal", "从需求推荐到离线演练", "Offline rehearsal"],
      ["skill-routing", "技能协作与交接", "Skill routing"],
      ["prototype-builder", "原型画布与曲线编排", "Prototype canvas"],
      ["page-readiness", "页面出稿与异常适配规范", "Page readiness"],
    ],
  },
  {
    zh: "Web3 与跨端",
    en: "Web3 & devices",
    items: [
      ["web3-design", "Web3 业务交互与动效", "Web3 flows"],
      ["desk-handoff", "交易界面评审与研发交付", "Trading UI handoff"],
      ["joint-review", "Web3 异常与跨端联合验收", "Cross-device review"],
      ["foldable", "折叠屏设计与验收", "Foldables"],
      ["platform-review", "多端设计与修改前后验收", "Platform comparison"],
    ],
  },
  {
    zh: "动效与 Figma",
    en: "Motion & Figma",
    items: [
      ["figma-handoff", "Figma 自动出稿与验收", "Figma handoff"],
      ["motion", "Motion Studio 使用指南", "Motion Studio"],
      ["motion-studies", "交互研究 · 114 个本地示例", "Interaction studies"],
      ["web-growth", "Moka Motion · Web 增长动效", "Web growth"],
      ["token-performance", "样式变量与播放流畅度复验", "Tokens and playback"],
    ],
  },
  {
    zh: "质量与发布",
    en: "Quality & release",
    items: [
      ["acceptance", "从需求到复验", "Acceptance"],
      ["coverage", "Moka 模块验收清单", "Module coverage"],
      ["quality-guide", "从设计基准到版本质量看板", "Quality dashboard"],
      ["review", "改版与发布前验收", "Pre-release review"],
      ["regression", "第三轮问题复测索引", "Regression"],
      ["release", "从需求到修复复验", "Release checks"],
      ["trace", "设计验收追溯台账", "Traceability"],
    ],
  },
];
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
          {en ? "Skill directory" : "功能全览"} <sup>{count}</sup>
        </h2>
        <p>
          {en
            ? "Open the repository in Codex. Start with $moka-design for a full brief or call a single skill for a focused task."
            : "在 Codex 中打开项目，整段需求可交给 $moka-design，也可以只调用一项技能。"}
        </p>
        <Explorer en={en} />
        <p>
          {en
            ? "Figma edits require a connected tool and write access. Audits need a reachable page or screenshots and a design reference."
            : "写入 Figma 需要连接相应工具并拥有文件编辑权限。走查前请提供可访问的页面或截图，以及用于比对的设计基准。"}
        </p>
      </section>
      <section id="guides">
        <code>03 / GUIDES</code>
        <h2>{en ? "Workflow guides" : "专项指南"}</h2>
        <p>
          {en
            ? "Explore the topics covered at each stage of a project."
            : "按项目阶段梳理设计方法、交付要求与验收重点。"}
        </p>
        {guides.map((group) => (
          <details key={group.en}>
            <summary>
              {en ? group.en : group.zh} · {group.items.length}
            </summary>
            <ul>
              {group.items.map(([file, cn, title]) => (
                <li key={file}>{en ? title : cn}</li>
              ))}
            </ul>
          </details>
        ))}
      </section>
    </main>
  );
}
