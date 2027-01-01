import Link from "next/link";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { meta, Schema } from "../../seo";
import { groups } from "./catalog";
import { Explorer, Walkthrough } from "./explorer";
import "./workflow.css";
type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang, "ai-workflow");
}
const tools = [
  [
    "builder",
    "原型画布",
    "Prototype canvas",
    "拖拽布局、演示跳转，导出当前页",
    "Lay out pages, present and export",
  ],
  [
    "route",
    "需求推荐",
    "Task matching",
    "根据需求查找合适的技能",
    "Find skills for a brief",
  ],
  [
    "library",
    "案例库",
    "Case library",
    "按场景查看设计案例",
    "Browse examples by scenario",
  ],
  [
    "style",
    "行业对照",
    "Industry styles",
    "比较同一内容的视觉方向",
    "Compare art directions",
  ],
  [
    "fold",
    "折叠屏",
    "Foldables",
    "检查窗口和姿态变化",
    "Explore posture changes",
  ],
  [
    "lint",
    "画板检查",
    "Layer checks",
    "定位越界与遮挡",
    "Find clipping and overlaps",
  ],
  [
    "review",
    "设计评审",
    "Design review",
    "记录问题和修改建议",
    "Record findings and next steps",
  ],
  [
    "platform",
    "多端适配",
    "Breakpoints",
    "查看跨端排版与尺寸",
    "Inspect layouts by device",
  ],
  [
    "compare",
    "A/B 验收",
    "A/B comparison",
    "对照设计稿与实现截图",
    "Compare design and implementation",
  ],
  [
    "desk",
    "风格与终端",
    "Workspace",
    "调整行情终端的布局与风格",
    "Arrange a market dashboard",
  ],
  [
    "handoff",
    "交付与变更",
    "Handoff",
    "跟踪规格、变更和交付物",
    "Track specs and revisions",
  ],
  [
    "sequence",
    "动效编排",
    "Motion timeline",
    "编排状态通知，导出时序",
    "Sequence feedback and export timing",
  ],
  [
    "simulate",
    "流程与无障碍",
    "Accessibility",
    "模拟中断并检查恢复路径",
    "Simulate interruptions and recovery",
  ],
];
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
function Artwork() {
  return (
    <svg className="flow-art" viewBox="0 0 520 400" aria-hidden="true">
      <defs>
        <linearGradient id="fo" x2="1" y2="1">
          <stop stopColor="#f1dcff" />
          <stop offset=".5" stopColor="#c5a5ff" />
          <stop offset="1" stopColor="#8b55ed" />
        </linearGradient>
      </defs>
      {["#522bc4", "#8361ff", "url(#fo)"].map((fill, i) => (
        <g
          key={fill}
          transform={`translate(260 ${272 - i * 68}) scale(1 .5) rotate(45)`}
        >
          <rect
            x="-151"
            y="-151"
            width="302"
            height="302"
            rx="44"
            fill={fill}
            stroke="#eee5ff"
            strokeWidth="2"
          />
          {i === 2 ? (
            <path
              fill="#291352"
              d="M0 -128Q12 -12 128 0Q12 12 0 128Q-12 12 -128 0Q-12 -12 0 -128"
            />
          ) : (
            Array.from({ length: 9 }, (_, k) => (
              <path
                key={k}
                d={`M-125 ${k * 30 - 120}h250 M${k * 30 - 120} -125v250`}
                stroke="#d7cbff"
                opacity=".38"
              />
            ))
          )}
        </g>
      ))}
    </svg>
  );
}
export default async function Workflow({ params }: Props) {
  const { lang } = await params,
    en = lang === "en",
    count = groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <main className="workflow">
      <Schema lang={lang} project="ai-workflow" />
      <div className="line eyebrow">
        <Link href={"/" + lang}>← MOKA</Link>
        <Link href={en ? "/zh/ai-workflow" : "/en/ai-workflow"}>
          {en ? "中文" : "EN"} ↗
        </Link>
      </div>
      <div className="flow-hero">
        <div>
          <code>MOKA DESIGN AGENT</code>
          <h1>{en ? "AI Design Workflow" : "AI 设计工作流"}</h1>
          <p>
            {en
              ? "I built this workflow in Codex to turn a brief into a working prototype, refine the details and check the finished interface against the design."
              : "我把日常设计流程整理成一套 Codex 技能。从一句需求开始，做出能操作的原型，打磨视觉和动效，再对照设计稿验收上线前的页面。"}
          </p>
          <div className="flow-links">
            <a className="contact" href="#skills">
              {en ? "Explore" : "浏览"} {count} {en ? "skills" : "项技能"}{" "}
              <ArrowDown size={17} />
            </a>
            <a href="#web-tools">
              {en ? "Online tools" : "在线工具"} <ArrowDown size={16} />
            </a>
            <a href="#guides">
              {en ? "Guides" : "专项指南"} <ArrowDown size={16} />
            </a>
          </div>
        </div>
        <Artwork />
      </div>
      <section>
        <code>01 / WALKTHROUGH</code>
        <h2>{en ? "Design a wallet transfer" : "一次钱包转账，五步设计"}</h2>
        <p>
          {en
            ? "A simulated Web3 transfer. Pick a step to see what each skill contributes."
            : "以模拟转账为例，点选步骤，看看 AI 如何协助设计，以及每一步需要做的判断。"}
        </p>
        <Walkthrough en={en} />
      </section>
      <section id="skills">
        <code>02 / SKILLS</code>
        <h2>{en ? "Skill directory" : "功能全览"}</h2>
        <p>
          {en
            ? "Open the repository in Codex. Start with $moka-design for a full brief or call a single skill for a focused task. Select a row for its inputs, outputs and checks."
            : "在 Codex 中打开项目，整段需求可交给 $moka-design，也可以只调用一项技能。点击下方条目，查看所需输入、交付物与验收标准。"}
        </p>
        <a
          className="flow-repo"
          href="https://github.com/nemo-crypto/moka-design-agent#readme"
          target="_blank"
          rel="noopener noreferrer"
        >
          {en ? "Repository & setup" : "获取项目与使用说明"}
          <ArrowUpRight size={16} />
        </a>
        <Explorer en={en} />
        <p>
          {en
            ? "Figma edits require a connected tool and write access. Audits need a reachable page or screenshots and a design reference."
            : "写入 Figma 需要连接相应工具并拥有文件编辑权限。走查前请提供可访问的页面或截图，以及用于比对的设计基准。"}
        </p>
      </section>
      <section id="web-tools">
        <code>03 / PLAYGROUND</code>
        <h2>{en ? "Online tools" : "在线工具"}</h2>
        <p>
          {en
            ? "Explore these tools directly in your browser without Codex. The demos are in Chinese."
            : "无需安装 Codex。选择一个任务，在浏览器里直接体验。"}
        </p>
        <div className="flow-tools">
          {tools.map(([id, zh, title, note, sub]) => (
            <a
              key={id}
              href={"/design-system/guide/#" + id}
              target="_blank"
              rel="noopener noreferrer"
            >
              <b>
                {en ? title : zh} <ArrowUpRight size={17} />
              </b>
              <span>{en ? sub : note}</span>
            </a>
          ))}
        </div>
      </section>
      <section id="guides">
        <code>04 / GUIDES</code>
        <h2>{en ? "Workflow guides" : "专项指南"}</h2>
        <p>
          {en
            ? "Choose a task for step-by-step instructions in Chinese."
            : "按项目阶段查看具体操作步骤、交付要求和检查清单。"}
        </p>
        {guides.map((group) => (
          <details key={group.en}>
            <summary>
              {en ? group.en : group.zh} · {group.items.length}
            </summary>
            {group.items.map(([file, cn, title]) => (
              <a
                key={file}
                href={
                  "https://github.com/nemo-crypto/moka-design-agent/blob/main/workflows/" +
                  file +
                  ".md"
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                {en ? title : cn} <ArrowUpRight size={16} />
              </a>
            ))}
          </details>
        ))}
      </section>
    </main>
  );
}
