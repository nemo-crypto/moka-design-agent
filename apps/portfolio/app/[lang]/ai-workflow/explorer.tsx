"use client";
import { useState, useEffect, useRef } from "react";
import {
  Pause,
  Play,
  Copy,
  Search,
  Check,
  Plus,
  ChevronDown,
  Layers,
  GitBranch,
  PanelsTopLeft,
  Orbit,
  ClipboardCheck,
} from "lucide-react";
import { Storyboard } from "./storyboard";
import { stages } from "./guides";
import { groups } from "./catalog";

const steps = [
  [
    "明确需求",
    "Brief",
    "转账前，用户要核对什么？",
    "What should people check before sending?",
    [
      "把「转一笔钱」拆成四个问题。转给谁、走哪条网络、转多少、费用是多少？",
      "先锁定收款地址和网络。流程图只显示地址首尾，确认页再展示完整地址。",
      "把转账金额和手续费分开列出，再算出总支出，避免用户把费用看成到账金额。",
    ],
    [
      "Turn a transfer into four questions. Who receives it, on which network, for how much and at what cost?",
      "Pair the recipient with the network. Abbreviate the address here and show it in full at review.",
      "Separate the amount from the fee, then show the total so it cannot be mistaken for the amount received.",
    ],
    "product-analysis",
  ],
  [
    "设计流程",
    "Flow",
    "钱发出去了吗？",
    "Did the transfer go through?",
    [
      "签名请求交给钱包后，界面要能区分用户拒绝与网络仍在处理这两种情况。",
      "用户拒绝签名后保留已填信息，允许返回修改，或核对后重新签名。",
      "结果还没返回时，保留原单编号，提供查询进度入口，避免用户重复提交。",
    ],
    [
      "After requesting a signature, distinguish a rejected request from a transfer awaiting confirmation.",
      "Keep the entered details after rejection so the sender can edit them or sign again after review.",
      "While the outcome is unknown, keep the reference and offer a status check to prevent duplicate submissions.",
    ],
    "user-flow",
  ],
  [
    "制作原型",
    "Prototype",
    "先看清金额，再看细节。",
    "Make the amount easy to scan.",
    [
      "先排版再填数据。把金额放在视觉中心，收款信息和费用依次向下排列。",
      "填入模拟金额和长地址，检查窄屏下能否逐字核对，也能看清总支出。",
      "把强调色留给确认按钮。让用户扫完金额和收款信息，再自然地看到下一步。",
    ],
    [
      "Start with hierarchy. Give the amount the most space and arrange recipient details and fees below.",
      "Use a long address and mock amounts to check that every character and the total remain visible.",
      "Reserve the accent for the action so the eye moves from the amount and recipient to confirmation.",
    ],
    "interaction-design",
  ],
  [
    "打磨动效",
    "Motion",
    "等候时，界面如何回应？",
    "How does waiting feel?",
    [
      "按下按钮后立即给出反馈，锁定重复操作，为等待状态留出位置。",
      "网络尚未返回结果。用旋转图标和「等待确认」说明进度，关闭动画时仍保留文字。",
      "演示收到模拟回执后，按钮切换为「已到账」。用对勾、颜色和文字共同传达结果。",
    ],
    [
      "Acknowledge the tap immediately, block a second submission and make room for status feedback.",
      "Pair the spinner with a pending label. The message stays readable even when motion is disabled.",
      "Once the simulated receipt arrives, a checkmark, a color change and a label communicate success.",
    ],
    "motion-feedback",
  ],
  [
    "验收交付",
    "Review",
    "交付前，再走一遍。",
    "Walk through every outcome.",
    [
      "在窄屏上检查金额、长地址与按钮。文字换行后，主要操作仍需完整可见。",
      "用键盘依次走过可操作控件，确认焦点清晰可见，回车只提交一次。",
      "对照桌面版与移动版，核对金额和状态是否一致。交付截图、问题记录和未验证项。",
    ],
    [
      "Check the amount, address and action on a narrow screen. Keep the button visible as text wraps.",
      "Tab through the controls. Check that focus is visible and Enter submits only once.",
      "Compare amounts and states across desktop and mobile. Hand off screenshots, findings and untested cases.",
    ],
    "ui-audit",
  ],
] as const;
const symbols = [Layers, GitBranch, PanelsTopLeft, Orbit, ClipboardCheck];
export function Walkthrough({ en }: { en: boolean }) {
  const [frame, seek] = useState(0);
  const index = Math.floor(frame / 3);
  const beat = frame % 3;
  const selectFrame = (next: number) => {
    play(false);
    seek(next);
  };
  const step = steps[index];
  const stageInfo = stages[step[6]];
  const SymbolIcon = symbols[index];
  const lang = en ? 1 : 0;
  const [status, notify] = useState("");
  const prompt = en
    ? "$moka-design Design a wallet transfer review using mock data. Deliver an offline HTML prototype in light and dark themes. Include rejection, delayed confirmation and status lookup. Check address wrapping and keyboard focus at 320, 390 and 1440 px. List verified and open items."
    : "$moka-design 设计钱包转账确认页，使用模拟数据，交付可离线运行的明暗主题 HTML 原型。覆盖拒签、确认延迟和原单查询。在 320、390、1440px 下检查地址换行与键盘焦点。列出已验证项和待确认项。";
  const [playing, play] = useState(false);
  const [visible, show] = useState(false);
  const duration = 3300;
  const remaining = useRef(duration);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => play(!motion.matches);
    sync();
    motion.addEventListener("change", sync);
    let inView = false;
    const update = () => show(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    document.addEventListener("visibilitychange", update);
    observer.observe(stage.current!);
    return () => {
      motion.removeEventListener("change", sync);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useEffect(() => {
    remaining.current = duration;
  }, [frame]);
  useEffect(() => {
    if (!playing || !visible) return;
    const start = performance.now();
    const timer = window.setTimeout(
      () => seek((i) => (i + 1) % (steps.length * 3)),
      remaining.current,
    );
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(
        0,
        remaining.current - (performance.now() - start),
      );
    };
  }, [playing, visible, frame]);
  return (
    <div className="demo" data-running={playing && visible}>
      <div className="flow-hero">
        <div>
          <code>01 / MOKA DESIGN AGENT</code>
          <h1>{en ? "AI Design Workflow" : "AI 设计工作流"}</h1>
          <p>
            {en
              ? "See how I use AI to design a wallet transfer, from the first sketch to the final review."
              : "以钱包转账为例，看我如何用 AI 梳理需求、推敲交互，再把设计细节落实到交付。"}
          </p>
          <div className="flow-example" key={index}>
            <code>$moka-{step[6]}</code>
            <h2>{step[en ? 3 : 2]}</h2>
            <p key={beat}>{step[en ? 5 : 4][beat]}</p>
          </div>
        </div>
        <Storyboard
          beat={beat}
          choose={selectFrame}
          index={index}
          en={en}
          boardRef={stage}
        />
      </div>
      <div className="flow-rail">
        <button
          className="play-flow"
          aria-label={
            playing ? (en ? "Pause" : "暂停演示") : en ? "Play" : "播放演示"
          }
          onClick={() => play(!playing)}
        >
          {playing ? (
            <Pause size={17} fill="currentColor" />
          ) : (
            <Play size={17} fill="currentColor" />
          )}
        </button>
        <div
          className="flow-steps"
          role="group"
          aria-label={en ? "Design stages" : "设计阶段"}
        >
          {steps.map((s, i) => (
            <button
              key={s[0]}
              aria-pressed={index === i}
              aria-controls="guides"
              onClick={() => selectFrame(i * 3)}
            >
              <small>0{i + 1}</small>
              <span className="step-name">{s[en ? 1 : 0]}</span>
              <span className="step-short">
                {
                  (en
                    ? ["Brief", "Flow", "Model", "Motion", "QA"]
                    : ["需求", "流程", "原型", "动效", "验收"])[i]
                }
              </span>
              {index === i && (
                <i
                  key={beat}
                  style={
                    {
                      animationDuration: duration + "ms",
                      "--start": beat / 3,
                      "--end": (beat + 1) / 3,
                    } as React.CSSProperties
                  }
                />
              )}
            </button>
          ))}
        </div>
      </div>
      <div
        id="guides"
        className="stage-notes"
        onFocus={() => play(false)}
        onPointerDown={() => play(false)}
      >
        <div className="stage-output" key={step[6]}>
          <div className="output-label">
            <SymbolIcon size={21} />
            {en ? "Deliverable" : "阶段交付物"}　/　0{index + 1}
          </div>
          <h3>{stageInfo.output[lang]}</h3>
          <p>{stageInfo.note[lang]}</p>
        </div>
        <div className="stage-checks" key={index}>
          <h3>
            {step[lang]} · {en ? "Guides" : "专项指南"}{" "}
            <sup>{stageInfo.guides.length}</sup>
          </h3>
          {stageInfo.guides.map(([zh, title, tip, hint], i) => (
            <details
              key={zh}
              onToggle={(event) => {
                if (event.currentTarget.open) play(false);
              }}
            >
              <summary>
                <small>0{i + 1}</small>
                {en ? title : zh}
                <Plus size={18} aria-hidden="true" />
              </summary>
              <p>{en ? hint : tip}</p>
            </details>
          ))}
        </div>
      </div>
      <div className="flow-prompt">
        <details>
          <summary>
            <ChevronDown size={17} />
            {en ? "Full brief for Codex" : "完整示例指令"}
          </summary>
          <p>{prompt}</p>
        </details>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(prompt);
              notify("ok");
            } catch {
              notify("fail");
            }
          }}
        >
          {status === "ok" ? <Check size={16} /> : <Copy size={16} />}
          {status === "ok"
            ? en
              ? "Copied"
              : "已复制"
            : en
              ? "Copy"
              : "复制指令"}
        </button>

        <small role="status">
          {status === "fail"
            ? en
              ? "Expand the brief and select the text to copy."
              : "请展开指令，选中文字复制。"
            : en
              ? "Paste into Codex with the repository open."
              : "在 Codex 打开仓库根目录后粘贴使用。"}
        </small>
      </div>
    </div>
  );
}

export function Explorer({ en }: { en: boolean }) {
  const [filter, set] = useState(-1),
    [query, search] = useState("");
  const matches = groups.flatMap((group, i) =>
    filter === -1 || filter === i
      ? group.items.filter((item) =>
          [
            group.zh,
            group.en,
            "$moka-" + item.key,
            item.zh,
            item.en,
            item.result,
            item.desc,
          ]
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
        )
      : [],
  );
  return (
    <>
      <div className="flow-search">
        <Search size={19} />
        <input
          type="search"
          aria-label={en ? "Find a skill" : "搜索技能"}
          placeholder={
            en ? "Search tasks, outputs or skills" : "搜索任务、交付物或技能名"
          }
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <span aria-live="polite">
          {matches.length} {en ? "skills" : "项"}
        </span>
      </div>
      <div className="filters">
        {[en ? "All" : "全部", ...groups.map((g) => (en ? g.en : g.zh))].map(
          (v, i) => (
            <button
              key={v}
              aria-pressed={filter === i - 1}
              onClick={() => set(i - 1)}
            >
              {v}
            </button>
          ),
        )}
      </div>
      {!matches.length && (
        <p>
          {en ? "No matches. " : "没有匹配的技能。"}
          <button
            onClick={() => {
              set(-1);
              search("");
            }}
          >
            {en ? "Reset" : "重置筛选"}
          </button>
        </p>
      )}
      <div className="flow-list">
        {matches.map((item) => (
          <div key={item.key}>
            <b>{en ? item.en : item.zh}</b>
            <span>{en ? item.desc : item.result}</span>
            <code>$moka-{item.key}</code>
          </div>
        ))}
      </div>
    </>
  );
}
