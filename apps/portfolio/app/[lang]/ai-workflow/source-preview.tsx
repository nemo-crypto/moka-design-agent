"use client";

import { useState } from "react";
import { Folder, FolderOpen, GitBranch } from "lucide-react";
import "./source-preview.css";

// top 对应原图中的目录行，替换截图时一并核对。
const folders = [
  {
    name: "skills",
    top: 333,
    zh: "拆解设计任务",
    en: "Define the task",
    text: [
      "从需求分析到界面验收，每项技能都写明需要哪些资料、如何判断、交付什么。",
      "Each skill sets out its inputs, design decisions and expected deliverables.",
    ],
  },
  {
    name: "workflows",
    top: 413,
    zh: "串联设计步骤",
    en: "Connect the steps",
    text: [
      "把单项技能串成完整流程，比如从钱包转账原型到跨端验收。",
      "Guides connect individual skills, from a wallet prototype to a cross-device review.",
    ],
  },
  {
    name: "design-system",
    top: 169,
    zh: "统一视觉语言",
    en: "Set the visual language",
    text: [
      "用同一套颜色、字体、图标和组件，保持不同页面的视觉一致性。",
      "Shared colors, type, icons and components keep screens consistent.",
    ],
  },
  {
    name: "examples",
    top: 210,
    zh: "验证交互",
    en: "Test the interaction",
    text: [
      "用模拟数据走一遍钱包原型，检查转账确认和异常反馈是否清楚。",
      "Walk through the wallet prototype with mock data to check confirmations and error feedback.",
    ],
  },
] as const;

export function SourcePreview({ en }: { en: boolean }) {
  const [active, select] = useState(0);
  const current = folders[active];
  const title = en ? "Workflow source" : "工作流源码";
  const screenshot = (
    <img
      src="/moka-repository.png"
      loading="lazy"
      width="908"
      height="1140"
      alt={
        en
          ? "Moka Design Agent repository files and README on GitHub"
          : "GitHub 上的 Moka Design Agent 文件目录与 README 截图"
      }
    />
  );
  return (
    <section className="repo" aria-labelledby="repo-title">
      <div>
        <code>02 / SOURCE</code>
        <h2 id="repo-title">{title}</h2>
        <p>
          {en
            ? "I keep my design methods, guides and prototypes together in Moka Design Agent."
            : "我把设计方法、交付规范和交互原型整理在 Moka Design Agent 里。"}
        </p>
        <div
          className="repo-folders"
          role="group"
          aria-label={en ? "Locate a folder" : "定位目录"}
        >
          {folders.map((item, i) => {
            const Icon = i === active ? FolderOpen : Folder;
            return (
              <button
                key={item.name}
                aria-pressed={active === i}
                onClick={() => select(i)}
                aria-controls="repo-note"
              >
                <Icon size={19} />
                {item.name}/
              </button>
            );
          })}
        </div>
        <div id="repo-note" aria-live="polite">
          <div key={current.name}>
            <h3>{en ? current.en : current.zh}</h3>
            <p>{current.text[en ? 1 : 0]}</p>
          </div>
        </div>
      </div>
      <figure className="repo-frame">
        <figcaption className="repo-bar">
          <GitBranch size={17} aria-hidden="true" /> moka-design-agent
        </figcaption>
        <div className="repo-shot">
          {screenshot}
          <span
            className="repo-marker"
            aria-hidden="true"
            style={{ top: (current.top / 1140) * 100 + "%" }}
          />
        </div>
      </figure>
    </section>
  );
}
