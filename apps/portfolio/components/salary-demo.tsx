"use client";

import { useState } from "react";

const samples = [
  ["广东", "Guangdong", 8200, 8610],
  ["浙江", "Zhejiang", 8000, 8240],
  ["江苏", "Jiangsu", 7800, 7644],
  ["四川", "Sichuan", 6800, 7072],
] as const;

export function SalaryDemo({ en }: { en: boolean }) {
  const [index, select] = useState(0);
  const lang = en ? 1 : 0;
  const entry = samples[index];
  const [, , previous, current] = entry;
  const change = current - previous;
  const sign = change > 0 ? "+" : "";
  const currency = (n: number) => "¥" + n.toLocaleString("en-US");
  return (
    <div className="salary-demo">
      <div>
        <h4>{en ? "Monthly pay by province" : "各省平均月薪"}</h4>
        <p>
          {en
            ? "Interactive reconstruction · Sample data"
            : "交互重现 · 模拟数据"}
        </p>
        {samples.map((item, i) => (
          <button
            key={item[1]}
            aria-pressed={index === i}
            onClick={() => select(i)}
          >
            {item[lang]}
            <span>
              <i style={{ width: item[3] / 100 + "%" }} />
            </span>
            {currency(item[3])}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <p>
          {entry[lang]} · {en ? "Month over month" : "薪资环比"}
        </p>
        <strong>
          {sign}
          {((change / previous) * 100).toFixed(1)}%
        </strong>
        <p>
          {en ? "Previous" : "上月"}　{currency(previous)}
        </p>
        <p>
          {en ? "Current" : "本月"}　{currency(current)}
        </p>
      </div>
    </div>
  );
}
