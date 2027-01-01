"use client";

import Image from "next/image";
import { Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import { useRef, useState } from "react";

// 对应 jd-art.mjs 中各组矢量复原稿的数量。
const redraws: Record<number, number> = {
  4: 4,
  5: 7,
  6: 4,
  7: 4,
  19: 4,
  20: 1,
  21: 2,
  22: 3,
};
// 按阅读顺序排列 PDF 中独立保存的界面，保留页面可见范围。
const originals: Record<number, number[]> = {
  10: [87],
  14: [164, 165],
  15: [171, 173, 174, 172, 175],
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
    case 11:
      return [
        [t("功能曝光", "Discovery"), "50%"],
        [t("功能使用", "Adoption"), "40%"],
        [t("用户留存", "Retention"), "25%"],
        [t("调用次数", "AI calls"), "40%"],
      ];
    case 12:
      return en
        ? [
            ["Buying", "Filter and compare offers"],
            ["Catalog", "Map products and SKUs"],
            ["Fulfillment", "Investigate delays"],
            ["Merchandising", "Check inventory and supply"],
          ]
        : [
            ["采购运营", "筛选商品、比较价格"],
            ["商品运营", "匹配商品与 SKU"],
            ["履约运营", "排查订单异常和超时"],
            ["采销经理", "跟踪库存和供货情况"],
          ];
    case 13:
      return en
        ? [
            ["Too many tools", "Similar tasks live in different menus."],
            ["Low visibility", "New features are easy to miss."],
            ["Unclear outcomes", "Users need a preview of the result."],
          ]
        : [
            ["入口分散", "同一项任务要在多个菜单间切换。"],
            ["新功能难发现", "上新的工具容易被埋在列表里。"],
            ["用途不直观", "只看功能名称，很难判断能得到什么结果。"],
          ];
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
    case 23:
      return [
        [t("累计开通", "Memberships"), t("2.2 万家", "22K")],
        [t("累计引入 GMV", "Attributed GMV"), t("11 亿", "1.1B")],
        [t("人均单量变化", "Orders per user"), "+40%"],
        [t("销售占比", "Sales share"), "10%"],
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
  function picture(index: number) {
    return (
      <Image src={shots[index]} alt="" width={1920} height={1080} unoptimized />
    );
  }
  const notes = studyNotes(page, en);
  const metric = page === 11 || page === 23;
  return (
    <article className="jd-board" data-page={page}>
      <div className="jd-heading">
        <h4>
          {title}
          {vector && <small className="jd-caption">{disclosure}</small>}
        </h4>
        <button
          type="button"
          aria-label={(en ? "View original · " : "查看原稿 · ") + title}
          onClick={() => open(null)}
        >
          <Maximize2 size={16} />
        </button>
      </div>
      {Array.isArray(notes) ? (
        <dl className={metric ? "jd-metrics" : "jd-tasks"}>
          {notes.map(([name, value], i) => (
            <div key={name}>
              <dt>
                {!metric && <small>0{i + 1}</small>}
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
            {title}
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
