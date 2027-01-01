"use client";
import { useState, useEffect, useRef } from "react";
import {
  Plus,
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
    "转账前要核对的信息",
    "Transfer details",
    [
      "确认页需要显示收款人、网络、金额和手续费。",
      "流程图里只显示地址的开头和结尾。实际确认时，收款地址会完整显示。",
      "转账金额和手续费分两行列出。两项相加就是总支出。",
    ],
    [
      "Show the recipient, network, amount and fee.",
      "The diagram shortens the address. The review screen shows it in full.",
      "Show the amount and fee separately, then add them up for the total.",
    ],
    "product-analysis",
  ],
  [
    "设计流程",
    "Flow",
    "拒绝签名和等待确认",
    "Declined or pending?",
    [
      "拒绝签名意味着这笔转账还没发出。已经提交的交易则需要等网络确认。",
      "拒绝签名后，之前填的内容会保留，可以修改后再签名。",
      "等待期间可以凭交易编号查进度，不用重新提交。",
    ],
    [
      "A declined signature means nothing was sent. A submitted transfer still needs network confirmation.",
      "If you decline, your entries stay in place. You can edit them before signing again.",
      "Use the transaction ID to check progress instead of sending again.",
    ],
    "user-flow",
  ],
  [
    "制作原型",
    "Prototype",
    "转账确认页的布局",
    "Review screen layout",
    [
      "转账金额放在顶部，下面是收款信息和费用。",
      "用一条长地址测试手机布局。地址换行后，每个字符和总金额都要看得清。",
      "确认按钮用强调色，和上面的交易明细区分开。",
    ],
    [
      "Put the amount at the top, above the recipient and fees.",
      "Test a long address on a phone. Every character and the total should remain visible.",
      "Use the accent color for the confirm button so it stands apart from the details.",
    ],
    "interaction-design",
  ],
  [
    "设计反馈",
    "Motion",
    "提交后的三种状态",
    "After you tap Send",
    [
      "点一次确认，按钮就显示「提交中」，暂时不能再点。",
      "网络还没确认时，页面显示「等待确认」。即使关掉动画，这行字也会保留。",
      "收到模拟回执后，按钮显示对勾和「已到账」。",
    ],
    [
      "The button reads “Submitting” and ignores further taps.",
      "While the network confirms the transfer, the status stays visible even with animations off.",
      "When the simulated receipt arrives, the button shows a checkmark and “Received.”",
    ],
    "motion-feedback",
  ],
  [
    "验收交付",
    "Review",
    "交付前的检查",
    "Before handoff",
    [
      "在手机上检查长地址换行后有没有挡住金额或按钮。",
      "用 Tab 键逐项切换，检查焦点是否清楚。按一次回车，只能提交一次。",
      "对照手机和电脑上的金额与状态，保存截图，记下问题和没测过的情况。",
    ],
    [
      "Check that a long address wraps without covering the amount or button on a phone.",
      "Tab through the controls. Focus should be visible and Enter should submit only once.",
      "Compare the amounts and statuses on mobile and desktop. Save screenshots and note any issues or gaps in testing.",
    ],
    "ui-audit",
  ],
] as const;
const symbols = [Layers, GitBranch, PanelsTopLeft, Orbit, ClipboardCheck];
export function Walkthrough({ en }: { en: boolean }) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [frame, seek] = useState(0);
  const index = Math.floor(frame / 3);
  const beat = frame % 3;
  const selectFrame = (next: number) => {
    if (Math.floor(next / 3) !== index) setReading(false);
    setToolsOpen(false);
    seek(next);
  };
  const step = steps[index];
  const stageInfo = stages[step[6]];
  const SymbolIcon = symbols[index];
  const lang = en ? 1 : 0;
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [reading, setReading] = useState(false);
  const playing = motionEnabled && !reading && !toolsOpen;
  const [visible, show] = useState(false);
  const duration = 4200;
  const remaining = useRef(duration);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotionEnabled(!motion.matches);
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
          <code>01 / WALKTHROUGH</code>
          <h1>{en ? "AI design workflow" : "AI 设计工作流"}</h1>
          <p>
            {en
              ? "Follow a wallet transfer from brief to design review. Switch to AI tools to explore the prompts behind each stage."
              : "跟着一笔转账，看我如何从需求梳理走到界面验收。切换到「AI 工具」，可以查看每个阶段的提示词。"}
          </p>
          <div className="flow-example">
            <code>$moka-{step[6]}</code>
            <h3 key={index}>{step[en ? 3 : 2]}</h3>
            <div className="flow-captions">
              {step[en ? 5 : 4].map((line, i) => (
                <p key={line} aria-hidden={i !== beat}>
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>
        <Storyboard
          beat={beat}
          choose={selectFrame}
          index={index}
          en={en}
          toolsOpen={toolsOpen}
          setToolsOpen={setToolsOpen}
          boardRef={stage}
        />
      </div>
      <div className="flow-rail">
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
      <div id="guides" className="stage-notes">
        <div className="stage-output" key={step[6]}>
          <div className="output-label">
            <SymbolIcon size={21} />
            {en ? "Deliverable" : "这一步的产出"}　/　0{index + 1}
          </div>
          <h3>{stageInfo.output[lang]}</h3>
          <p>{stageInfo.note[lang]}</p>
        </div>
        <div className="stage-checks" key={index}>
          <h3>
            {step[lang]} · {en ? "Guides" : "相关指南"}{" "}
            <sup>{stageInfo.guides.length}</sup>
          </h3>
          {stageInfo.guides.map(([zh, title, tip, hint], i) => (
            <details
              key={zh}
              onToggle={(event) => {
                setReading(
                  !!event.currentTarget.parentElement?.querySelector(
                    "details[open]",
                  ),
                );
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
    </div>
  );
}

const skills = groups.flatMap((group) => group.items);
// 中心保留总入口。三圈数量随目录长度分配，错开每一圈的起点。
const orbits = skills.map((_, i) => {
  const ring = i === 0 ? 0 : i <= 8 ? 1 : i <= 23 ? 2 : 3;
  const count = [1, 8, 15, skills.length - 24][ring];
  const angle =
    ((i - [0, 1, 9, 24][ring]) / count) * 2 * Math.PI -
    Math.PI / 2 +
    ring * 0.19;
  const radius = [0, 15.7, 28.7, 42.2][ring];
  return {
    x: 50 + radius * Math.cos(angle),
    y: 50 + radius * Math.sin(angle),
    size: [15.25, 10.9, 10.65, 10.35][ring],
    hue: (263 + i * 137.508) % 360,
  };
});

export function Explorer({ en }: { en: boolean }) {
  const [active, show] = useState<number | null>(null);
  const pointer = useRef("");
  const pool = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const item = active === null ? null : skills[active];
  useEffect(() => {
    const field = pool.current!;
    function outside(e: PointerEvent) {
      if (!field.contains(e.target as Node)) show(null);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  useEffect(() => {
    const field = pool.current!,
      card = detail.current;
    if (!card || active === null) return;
    const orb = field.querySelectorAll(".skill-orb span")[active];
    const position = () => {
      const bounds = field.getBoundingClientRect();
      const rect = orb.getBoundingClientRect();
      const x = rect.left + rect.width / 2 - bounds.left;
      const width = card.offsetWidth,
        height = card.offsetHeight;
      const left = Math.max(
        8,
        Math.min(x - width / 2, bounds.width - width - 8),
      );
      // 箭头占 8px，尖端与实际球面保留 8px。
      const gap = 16;
      const spaceBelow = innerHeight - rect.bottom;
      const needed = height + gap + 8;
      const below =
        (rect.top - bounds.top < needed && spaceBelow >= needed) ||
        (rect.top < needed && spaceBelow > rect.top);
      card.dataset.side = below ? "bottom" : "top";
      card.style.left = left + "px";
      card.style.top =
        (below ? rect.bottom + gap : rect.top - height - gap) -
        bounds.top +
        "px";
      card.style.setProperty("--tip", x - left - card.clientLeft + "px");
      card.style.setProperty(
        "--origin",
        "var(--tip) " + (below ? "-8px" : "calc(100% + 8px)"),
      );
      card.style.setProperty("--rise", below ? "-8px" : "8px");
      card.style.visibility = "visible";
    };
    let frame = 0;
    const track = () => {
      position();
      if (orb.getAnimations().some((a) => a.playState === "running"))
        frame = requestAnimationFrame(track);
    };
    const observer = new ResizeObserver(position);
    observer.observe(field);
    observer.observe(card);
    track();
    window.addEventListener("scroll", position, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", position);
    };
  }, [active]);
  return (
    <div
      ref={pool}
      className="skill-pool"
      lang={en ? "en" : "zh"}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) show(null);
      }}
      onKeyDown={(e) => {
        pointer.current = "";
        if (e.key === "Escape") show(null);
      }}
    >
      {skills.map((skill, i) => {
        const title = "$moka-" + skill.key;
        const orbit = orbits[i],
          focus = active === null ? orbit : orbits[active];
        const dx = orbit.x - focus.x,
          dy = orbit.y - focus.y;
        const push = Math.hypot(dx, dy) < 17 ? 0.085 : 0;
        return (
          <button
            className="skill-orb"
            key={skill.key}
            aria-expanded={active === i}
            aria-label={title}
            aria-describedby={active === i ? "skill-info" : undefined}
            onPointerDown={(e) => {
              pointer.current = e.pointerType;
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") show(i);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") show(null);
            }}
            onFocus={(e) => {
              if (
                pointer.current !== "touch" &&
                e.currentTarget.matches(":focus-visible")
              )
                show(i);
            }}
            onBlur={() => show((n) => (n === i ? null : n))}
            onClick={(e) => {
              if (e.detail === 0 || pointer.current === "touch")
                show((n) => (n === i ? null : i));
              else show(i);
              pointer.current = "";
            }}
            style={
              {
                "--h": orbit.hue,
                "--x": orbit.x + "%",
                "--y": orbit.y + "%",
                "--diameter": orbit.size + "%",
                "--dx": dx * push + "cqw",
                "--dy": dy * push + "cqw",

                "--period": 6 + (i % 5) + "s",
                "--delay": -i * 2.73 + "s",
                "--shift": i % 2 ? 1 : -1,
                "--sway": i === 0 ? "0%" : 2 + (i % 3) + "%",
              } as React.CSSProperties
            }
          >
            <span>
              <strong>
                <small>$moka-</small>
                {skill.key}
              </strong>
            </span>
          </button>
        );
      })}
      {item && (
        <div
          className="orb-detail"
          key={item.key}
          id="skill-info"
          style={{ "--h": orbits[active!].hue } as React.CSSProperties}
          role="tooltip"
          ref={detail}
        >
          <svg className="orb-tail" aria-hidden="true" viewBox="0 0 32 12">
            <path
              d="M0 2 C10 2 10 10 16 10 C19 10 20 2 32 2"
              fill="var(--surface)"
              stroke="none"
            />
          </svg>
          <b>{en ? item.en : item.zh}</b>
          <p>{en ? item.desc : item.result}</p>
          <code>$moka-{item.key}</code>
        </div>
      )}
    </div>
  );
}
