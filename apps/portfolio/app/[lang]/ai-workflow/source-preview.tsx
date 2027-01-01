"use client";

import { useState } from "react";
import { Folder, FolderOpen, GitBranch } from "lucide-react";
import "./source-preview.css";

// top 对应原图中的目录行，替换截图时一并核对。
const folders = [
  {
    name: "skills",
    top: 333,
    zh: "技能说明",
    en: "Skill descriptions",
    text: [
      "每份技能说明都列出了要准备的资料、操作步骤和结果。",
      "Each skill lists what you need, what to do and what you’ll get.",
    ],
  },
  {
    name: "workflows",
    top: 413,
    zh: "项目流程",
    en: "Workflows",
    text: [
      "这里记录了一个项目里会用到哪些技能，以及使用顺序。",
      "These guides show which skills a project uses and in what order.",
    ],
  },
  {
    name: "design-system",
    top: 169,
    zh: "设计系统",
    en: "Design system",
    text: [
      "页面共用的配色、字体、图标和组件都在这里。",
      "This folder contains the shared colors, fonts, icons and components.",
    ],
  },
  {
    name: "examples",
    top: 210,
    zh: "示例项目",
    en: "Examples",
    text: [
      "钱包原型用的是模拟数据，可以试转账，也可以测试出错的情况。",
      "The wallet prototype uses sample data so you can test transfers and errors.",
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
        <code>03 / SOURCE</code>
        <h2 id="repo-title">{title}</h2>
        <p>
          {en
            ? "Moka Design Agent is on GitHub. These are the four main folders."
            : "Moka Design Agent 的源码在 GitHub 上。下面是常用的四个目录。"}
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
