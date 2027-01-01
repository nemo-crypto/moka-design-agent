"use client";

import { useRef, useState } from "react";
import {
  Folder,
  FolderOpen,
  GitBranch,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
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
  const [zoom, resize] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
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
            ? "I keep my design methods, guides and prototypes together in Moka Design Agent. Select a folder to locate it in the snapshot."
            : "我把设计方法、交付规范和交互原型整理在 Moka Design Agent 里。选择目录，在截图中查看它的位置。"}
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
      <div className="repo-frame">
        <button
          className="repo-open"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
          aria-label={en ? "Enlarge repository screenshot" : "放大源码截图"}
        >
          <span className="repo-bar">
            <GitBranch size={17} /> moka-design-agent <Maximize2 size={18} />
          </span>
          <span className="repo-shot">
            {screenshot}
            <span
              className="repo-marker"
              style={{ top: (current.top / 1140) * 100 + "%" }}
            />
          </span>
        </button>
      </div>
      <dialog
        className="repo-dialog"
        ref={dialog}
        aria-label={title}
        onClose={() => resize(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="repo-bar">
          <GitBranch size={17} />
          moka-design-agent
          <button
            aria-label={
              zoom
                ? en
                  ? "Fit image"
                  : "适应窗口"
                : en
                  ? "Actual size"
                  : "原始尺寸"
            }
            onClick={() => resize(!zoom)}
          >
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
          <button
            aria-label={en ? "Close" : "关闭"}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <div className="repo-scroll" data-zoom={zoom} tabIndex={0}>
          {screenshot}
        </div>
      </dialog>
    </section>
  );
}
