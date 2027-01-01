"use client";

import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useRef, useState } from "react";

// 对应 jd-art.mjs 中各组矢量复原稿的数量。
const redraws: Record<number, number> = {
  4: 4,
  5: 7,
  6: 4,
  7: 4,
  10: 1,
  14: 2,
  15: 5,
  19: 4,
  20: 1,
  21: 2,
  22: 3,
};
// 按阅读顺序排列 PDF 中独立保存的界面，保留页面可见范围。
const originals: Record<number, number[]> = {
  16: [
    181, 186, 188, 190, 191, 192, 183, 185, 187, 182, 189, 184, 193, 195, 196,
    197, 194, 198, 199,
  ],
};

function studyNotes(page: number, en: boolean) {
  const t = (cn: string, english: string) => (en ? english : cn);
  switch (page) {
    case 10:
      return (
        <p>
          {t(
            "选品、商品映射、识图转表和比价，四个常用工具集中在工作台。运营人员也可以直接输入问题，查找合适的工具。",
            "The workspace brings together sourcing, product matching, table extraction and price comparison. A search field lets teams start with a question.",
          )}
        </p>
      );
    case 17:
      return en
        ? [
            ["Recognize", "Identify the membership badge"],
            ["Compare", "Compare free and paid benefits"],
            ["Review", "Track sign-ups and usage"],
          ]
        : [
            ["识别身份", "从标识和配色辨认会员等级"],
            ["比较权益", "对照免费与付费会员的服务"],
            ["跟踪使用", "查看开通情况和下单表现"],
          ];
  }
}

export function JdBoard({
  page,
  title,
  en,
}: {
  page: number;
  title: string;
  en: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);
  const src = `/client-work/page-${page}.webp`;
  const [selected, setSelected] = useState<number | null>(null);
  const vector = Boolean(redraws[page]);
  const shots = vector
    ? Array.from(
        { length: redraws[page] },
        (_, i) => `/client-work/vector/${page}-${i}.svg`,
      )
    : (originals[page]?.map((id) => `/client-work/frame-${id}.webp`) ??
      (page === 18 ? [src] : []));
  const narrow =
    selected !== null &&
    (page === 5 || page === 22 || (page === 4 && selected < 2));
  const disclosure = en ? "Vector redraw · Sample data" : "矢量重绘 · 示例数据";
  const open = (index: number | null) => {
    setSelected(index);
    dialog.current?.showModal();
  };
  function fitBitmap(image: HTMLImageElement) {
    const container = image.closest<HTMLElement>(".jd-full");
    if (!container || !image.naturalWidth) return;
    container.style.setProperty("--jd-native", image.naturalWidth + "px");
    container.style.setProperty(
      "--jd-fit",
      Math.round(
        image.naturalWidth / Math.min(2, window.devicePixelRatio || 1),
      ) + "px",
    );
  }
  function picture(index: number) {
    return (
      <Image
        src={shots[index]}
        onLoad={vector ? undefined : (e) => fitBitmap(e.currentTarget)}
        alt={title + " " + (index + 1)}
        width={1920}
        height={1080}
        unoptimized
      />
    );
  }
  const notes = studyNotes(page, en);
  function step(delta: number) {
    if (selected !== null && shots.length > 1)
      setSelected((selected + delta + shots.length) % shots.length);
  }
  return (
    <article className="jd-board" data-page={page}>
      <div className="jd-heading">
        <h4>
          {title}
          {vector && <small className="jd-caption">{disclosure}</small>}
        </h4>
        {shots.length > 0 && page !== 18 && (
          <button
            className="jd-source"
            type="button"
            onClick={() => open(null)}
          >
            {en ? "Original" : "原稿"}
          </button>
        )}
        <button
          type="button"
          aria-label={(en ? "Enlarge · " : "放大 · ") + title}
          onClick={() => open(shots.length ? 0 : null)}
        >
          <Maximize2 size={16} />
        </button>
      </div>
      {Array.isArray(notes) ? (
        <dl className="jd-tasks">
          {notes.map(([name, value], i) => (
            <div key={name}>
              <dt>
                <small>0{i + 1}</small>
                {name}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        notes
      )}
      {shots.length > 0 && (
        <div className="jd-art">
          {shots.map((_, index) => {
            return (
              <button
                className="jd-single"
                type="button"
                aria-label={
                  (en ? "Enlarge · " : "放大 · ") + title + " " + (index + 1)
                }
                key={index}
                onClick={() => open(index)}
              >
                {picture(index)}
              </button>
            );
          })}
        </div>
      )}
      <dialog
        ref={dialog}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        aria-label={title}
        onClose={() => {
          setZoom(false);
          setSelected(null);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="jd-heading">
          <strong>
            {title}{" "}
            {selected === null
              ? en
                ? " · Original"
                : " · 原稿"
              : shots.length > 1
                ? ` · ${selected + 1}/${shots.length}`
                : ""}
            {vector && selected !== null && (
              <small className="jd-caption">{disclosure}</small>
            )}
          </strong>
          <button
            type="button"
            aria-label={en ? "Zoom" : "缩放"}
            aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
          >
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
          {selected !== null && shots.length > 1 && (
            <>
              <button
                type="button"
                aria-label={en ? "Previous" : "上一张"}
                onClick={() => step(-1)}
              >
                <ChevronLeft />
              </button>
              <button
                type="button"
                aria-label={en ? "Next" : "下一张"}
                onClick={() => step(1)}
              >
                <ChevronRight />
              </button>
            </>
          )}
          <button
            type="button"
            aria-label={en ? "Close" : "关闭"}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <div className="jd-original" key={selected ?? "full"} data-zoom={zoom}>
          <div className="jd-full" data-narrow={narrow}>
            {selected !== null ? (
              picture(selected)
            ) : (
              <Image
                src={src}
                onLoad={(e) => fitBitmap(e.currentTarget)}
                width={1920}
                height={1080}
                alt={title}
                unoptimized
              />
            )}
          </div>
        </div>
      </dialog>
    </article>
  );
}
