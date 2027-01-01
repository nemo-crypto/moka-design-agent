"use client";
import { useState, useEffect, useRef } from "react";
import { Pause, Play, Copy, Search, Check } from "lucide-react";
import { Storyboard } from "./storyboard";
import { groups } from "./catalog";

const steps = [
  [
    "明确需求",
    "Brief",
    "转账前，用户要核对什么？",
    "What should people check before sending?",
    "先列出收款地址、网络、金额和手续费。把拒签、确认延迟、重复点击写进验收标准。",
    "List the recipient, network, amount and fee. Define what happens on rejection, a delay or a second tap.",
    "product-analysis",
  ],
  [
    "设计流程",
    "Flow",
    "钱发出去了吗？",
    "Did the transfer go through?",
    "把拒签和等待确认分开。拒签可以重试，结果未知时保留原单编号，引导用户查询进度。",
    "Let people retry a rejected signature. For a pending transfer, keep the original reference and offer a status check.",
    "user-flow",
  ],
  [
    "制作原型",
    "Prototype",
    "先看清金额，再看细节。",
    "Make the amount easy to scan.",
    "用字号和留白区分本金与总支出。用模拟数据做一版可点击的明暗主题原型，让长地址完整换行。",
    "Use type and space to separate the amount from the total. Build a light and dark prototype with mock data and full address wrapping.",
    "interaction-design",
  ],
  [
    "打磨动效",
    "Motion",
    "等候时，界面如何回应？",
    "How does waiting feel?",
    "让按钮随提交状态切换，等待时给出进度提示。只有确认到账后才显示成功反馈，并提供静态替代。",
    "Show progress while waiting. Reserve the success cue for a confirmed result and provide a reduced-motion alternative.",
    "motion-feedback",
  ],
  [
    "验收交付",
    "Review",
    "交付前，再走一遍。",
    "Walk through every outcome.",
    "用键盘走完流程，在手机、平板和桌面检查地址、金额与焦点。交付截图、问题清单和未验证项。",
    "Test the keyboard path and check focus, addresses and amounts on mobile, tablet and desktop. Deliver screenshots, issues and untested cases.",
    "ui-audit",
  ],
];
export function Walkthrough({ en }: { en: boolean }) {
  const [index, set] = useState(0);
  const step = steps[index];
  const [status, notify] = useState("");
  const prompt = en
    ? "$moka-design Design a wallet transfer review using mock data. Deliver an offline HTML prototype in light and dark themes. Include rejection, delayed confirmation and status lookup. Check address wrapping and keyboard focus at 320, 390 and 1440 px. List verified and open items."
    : "$moka-design 设计钱包转账确认页，使用模拟数据，交付可离线运行的明暗主题 HTML 原型。覆盖拒签、确认延迟和原单查询。在 320、390、1440px 下检查地址换行与键盘焦点。列出已验证项和待确认项。";
  const [playing, play] = useState(false);
  const [visible, show] = useState(false);
  const duration = 8000;
  const remaining = useRef(duration);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => play(!motion.matches);
    sync();
    motion.addEventListener("change", sync);
    const observer = new IntersectionObserver(([entry]) =>
      show(entry.isIntersecting),
    );
    observer.observe(stage.current!);
    return () => {
      motion.removeEventListener("change", sync);
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    remaining.current = duration;
  }, [index]);
  useEffect(() => {
    if (!playing || !visible) return;
    const start = performance.now();
    const timer = window.setTimeout(
      () => set((i) => (i + 1) % steps.length),
      remaining.current,
    );
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(
        0,
        remaining.current - (performance.now() - start),
      );
    };
  }, [playing, visible, index]);
  return (
    <div className="demo" ref={stage} data-running={playing && visible}>
      <div className="flow-hero">
        <div>
          <code>01 / MOKA DESIGN AGENT</code>
          <h1>{en ? "AI Design Workflow" : "AI 设计工作流"}</h1>
          <p>
            {en
              ? "Follow one wallet transfer from the first brief to a final UI review. Five design decisions, each paired with a Codex skill."
              : "一次钱包转账，从一句需求到交付验收。我用五个设计决策，演示 AI 如何参与每一步。"}
          </p>
          <div className="flow-example" key={index}>
            <code>$moka-{step[6]}</code>
            <h3>{step[en ? 3 : 2]}</h3>
            <p>{step[en ? 5 : 4]}</p>
          </div>
        </div>
        <Storyboard index={index} en={en} />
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
        <div className="flow-steps">
          {steps.map((s, i) => (
            <button
              key={s[0]}
              aria-pressed={index === i}
              onClick={() => {
                play(false);
                set(i);
              }}
            >
              <small>0{i + 1}</small>
              {s[en ? 1 : 0]}
              {index === i && (
                <i style={{ animationDuration: duration + "ms" }} />
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="flow-prompt">
        <div className="line">
          <b>{en ? "Full brief for Codex" : "完整示例指令"}</b>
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
        </div>
        <p>{prompt}</p>
        <small role="status">
          {status === "fail"
            ? en
              ? "Select the text above to copy it."
              : "请手动选中上方文字复制。"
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
