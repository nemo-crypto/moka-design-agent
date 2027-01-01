"use client";
import { useState } from "react";
import { Orbit } from "lucide-react";
const tools = [
  [
    "Claude Code",
    "#ff925e",
    "梳理转账流程，分别说明余额不足、网络不匹配和拒绝签名时，用户下一步可以做什么。",
    "Map recovery steps for low funds, a network mismatch or a declined signature.",
  ],
  [
    "Cursor",
    "#d1bcff",
    "按现有组件搭建转账确认页。收款地址可以换行，转账金额、手续费和合计分行显示。",
    "Build the review screen. Wrap long addresses and separate the amount, fee and total.",
  ],
  [
    "Codex",
    "#68acff",
    "用模拟数据测试转账流程。检查取消签名能否保留输入，等待确认时能否避免重复提交。",
    "Check that declining keeps the form intact and pending transfers block duplicate submissions.",
  ],
] as const;
function Mark({ index }: { index: number }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      aria-hidden="true"
      fill="currentColor"
    >
      {index === 0 ? (
        Array.from({ length: 13 }, (_, i) => (
          <path
            key={i}
            d={i % 2 ? "M15 16L14 3L17 2Z" : "M15 17L14 1L18 1Z"}
            transform={`rotate(${(i * 360) / 13} 16 16)`}
          />
        ))
      ) : index === 1 ? (
        <path
          fillRule="evenodd"
          d="M16 1 29 8.5V23.5L16 31 3 23.5V8.5ZM4 9L16 16V29L28 9Z"
        />
      ) : (
        <>
          <rect x="1" y="3" width="30" height="26" rx="10" />
          <path
            d="m8 11 5 5-5 5m9 0h7"
            stroke="#121828"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      )}
    </svg>
  );
}
export function SkillMap({ en, initial }: { en: boolean; initial: number }) {
  const [active, setActive] = useState(initial);
  return (
    <div className="skill-map">
      <div
        className="map-graph"
        role="group"
        aria-label={en ? "AI tools" : "AI 工具"}
      >
        <div className="map-source">
          <Orbit />
          <b>Moka</b>
        </div>
        <svg
          className="map-paths"
          viewBox="0 0 240 240"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          {tools.map(([name, color], i) => {
            const y = 40 + i * 80;
            const line = `M0 ${104 + i * 16} C115 ${104 + i * 16} 125 ${y} 240 ${y}`;
            return (
              <g key={name} stroke={color} strokeWidth="2">
                <path d={line} opacity={active === i ? 0.95 : 0.44} />
                {active === i && (
                  <path d={line} className="map-signal" pathLength="100" />
                )}
              </g>
            );
          })}
        </svg>
        {tools.map(([name, color], i) => (
          <button
            type="button"
            key={name}
            style={{ "--tool": color } as React.CSSProperties}
            aria-pressed={active === i}
            onClick={() => setActive(i)}
          >
            <Mark index={i} />
            {name}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="map-prompt">
        <strong>
          {tools[active][0]}　/　
          {
            (en
              ? ["Brief", "Interface", "Testing"]
              : ["需求分析", "界面实现", "流程测试"])[active]
          }
        </strong>
        <p>{tools[active][en ? 3 : 2]}</p>
      </div>
    </div>
  );
}
