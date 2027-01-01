// 从原稿布局重建可缩放的作品集界面。运行 node jd-art.mjs 更新 SVG。
import { writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  History,
  SquarePen,
  X,
  ArrowUp,
  Paperclip,
  CircleCheck,
  ChevronUp,
  ChevronRight,
  Plus,
  FileSpreadsheet,
  Image,
  FileSearch,
  Scale,
  ShoppingCart,
  Clock,
  MessageCircle,
  ClipboardList,
  Receipt,
  ShieldCheck,
  Truck,
  Ticket,
  Gift,
  Store,
  Trophy,
  BriefcaseBusiness,
  Headphones,
  Building2,
  Heart,
  Search,
  Package,
  Wallet,
  Star,
  Check,
} from "lucide-react";

const ink = "#22232a",
  gray = "#62636c",
  light = "#f6f7fa",
  border = "#e9e9ef",
  pink = "#eb1767",
  red = "#ed2132",
  white = "#fff",
  blue = "#2451b3",
  gold = "#986033",
  ai = "url(#ai)";
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const box = (x, y, w, h, c = white, r = 8, s = "none") =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  c +
  '" stroke="' +
  s +
  '"/>';
const text = (
  x,
  y,
  label,
  size = 14,
  c = ink,
  weight = 400,
  anchor = "start",
) =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" font-size="' +
  size +
  '" font-weight="' +
  weight +
  '" fill="' +
  c +
  '" text-anchor="' +
  anchor +
  '">' +
  label +
  "</text>";
const mid = (x, y, label, size, c, w) =>
  text(x, y, label, size, c, w, "middle");
const icon = (I, x, y, size = 18, color = ink) =>
  renderToStaticMarkup(
    createElement(I, { x, y, size, color, strokeWidth: 1.7 }),
  );
const group = (x, y, s, body) =>
  '<g transform="translate(' +
  x +
  " " +
  y +
  ") scale(" +
  s +
  ')">' +
  body +
  "</g>";
const chip = (x, y, w, label, c = ai, fg = white, h = 32) =>
  box(x, y, w, h, c, 6) + mid(x + w / 2, y + h / 2 + 5, label, 14, fg, 550);
const gradient = (id, a, b) =>
  '<linearGradient id="' +
  id +
  '" x2="1" y2=".3"><stop stop-color="' +
  a +
  '"/><stop offset="1" stop-color="' +
  b +
  '"/></linearGradient>';
const defs =
  gradient("ai", "#d647e5", "#fb201e") +
  gradient("soft", "#fff", "#fff6fb") +
  gradient("metal", "#d6dce4", "#444958") +
  gradient("navy", "#132960", "#2654ac") +
  gradient("royal", "#3468ed", "#7396ff") +
  gradient("gold", "#794521", "#c38854") +
  gradient("cream", "#fff5e2", "#ffce9b");
function save(page, index, w, h, content, bg = white) {
  writeFileSync(
    "public/client-work/vector/" + page + "-" + index + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      w +
      " " +
      h +
      '" width="' +
      w +
      '" height="' +
      h +
      '" font-family="Arial, PingFang SC, Microsoft YaHei, sans-serif"><defs>' +
      defs +
      "</defs>" +
      box(0, 0, w, h, bg, 0) +
      content +
      "</svg>",
  );
}
const logo =
  text(0, 20, "Ai", 25, ai, 900) +
  text(22, 10, "✦", 12, pink) +
  text(34, 19, "采购管家", 18, ink, 650);
function header(w) {
  return (
    group(16, 16, 1, logo) +
    icon(History, w - 192, 20, 20) +
    text(w - 166, 35, "历史", 15) +
    icon(SquarePen, w - 118, 20, 19) +
    text(w - 93, 35, "新对话", 15) +
    icon(X, w - 32, 19, 22) +
    box(0, 57, w, 1, light, 0)
  );
}
function compose(w, h) {
  return (
    box(0, h - 154, w, 154, "url(#soft)", 0) +
    [FileSearch, Scale, Clock, ClipboardList]
      .map(
        (I, i) =>
          icon(I, 16 + (i * (w - 26)) / 4, h - 139, 15) +
          text(
            36 + (i * (w - 26)) / 4,
            h - 126,
            ["清单选品", "商品比价", "历史采购", "采购清单"][i],
            12,
          ),
      )
      .join("") +
    box(14, h - 106, w - 28, 92, white, 12, "#efb6d6") +
    text(29, h - 78, "描述采购需求，或上传 Excel 清单", 14, "#81828e") +
    icon(Paperclip, 28, h - 49, 19) +
    box(w - 58, h - 55, 33, 33, ai, 17) +
    icon(ArrowUp, w - 51, h - 48, 19, white)
  );
}
const bubble = (y, label, w = 390) =>
  chip(w - 226, y, 210, label, ai, white, 40);
function analysis() {
  const states = [
    ["Excel 上传", "识别到 32 条采购需求"],
    ["需求清单解析", "已提取品名、规格和采购数量"],
    ["AI 智能选品 · 推荐商品", "已匹配 32 条需求，正在生成对比清单"],
    ["为您跳转至选品结果页", "前往选品　›"],
  ];
  return (
    box(111, 79, 263, 51, "url(#soft)", 9) +
    icon(FileSpreadsheet, 125, 91, 26, "#168653") +
    text(160, 110, "采购分析－标准物料清单.xlsx", 14, gray, 520) +
    bubble(146, "帮我分析一下采购需求文档") +
    box(16, 205, 358, 426, white, 12, border) +
    text(32, 237, "✦", 18, ai) +
    text(56, 237, "深度分析", 15, ink, 600) +
    icon(ChevronUp, 338, 222, 18, gray) +
    box(31, 256, 328, 1, border) +
    '<path d="M43 286V557" stroke="#d9dce6" stroke-dasharray="3 4"/>' +
    states
      .map(([title, note], i) => {
        let y = 292 + i * 88;
        return (
          box(30, y - 18, 26, 26, white, 13) +
          (i === 3
            ? box(35, y - 13, 16, 16, "#ffe4f3", 8) +
              box(39, y - 9, 8, 8, pink, 4)
            : icon(CircleCheck, 34, y - 15, 18, "#159879")) +
          text(66, y, title, 16, ink, 550) +
          (i === 3
            ? chip(66, y + 14, 110, note)
            : box(66, y + 13, 282, 37, light, 6) +
              text(77, y + 37, note, 13, gray))
        );
      })
      .join("")
  );
}
function start(simple) {
  return (
    text(21, 158, "让采购变得", 39, ai, 700) +
    text(21, 205, "简单高效", 39, ai, 700) +
    text(22, 246, "一站式采购服务　智能选品　专业比价", 15, gray) +
    (simple
      ? ""
      : [Image, FileSearch, Scale, MessageCircle]
          .map(
            (I, i) =>
              box(18 + i * 90, 284, 82, 83, "#fff6fa") +
              icon(I, 46 + i * 90, 298, 26, pink) +
              mid(
                59 + i * 90,
                350,
                ["商品找同款", "清单选品", "商品比价", "采购咨询"][i],
                13,
              ),
          )
          .join("")) +
    group(
      20,
      simple ? 312 : 420,
      1,
      text(0, 0, "试试这样提问", 17, ink, 650) +
        [
          "帮我推荐适合会议室的咖啡机",
          "响应采购清单，匹配同款商品",
          "对比一下这几款商品的价格和参数",
        ]
          .map(
            (s, i) =>
              box(0, 26 + i * 57, 244 + i * 24, 42, light) +
              text(13, 52 + i * 57, s, 14),
          )
          .join(""),
    ) +
    (simple
      ? icon(Package, 22, 725, 36, pink) +
        text(22, 794, "已添加 1 件商品", 14, gray)
      : "")
  );
}
// 商品使用矢量示意，避免从低分辨率拼图放大商品照片。
function machine(x, y, size, i) {
  return group(
    x,
    y,
    size / 100,
    box(0, 0, 100, 100, "#f3f3f6") +
      box(
        24,
        12,
        53,
        76,
        ["#22242c", "url(#metal)", "#b68a64", "#555a69"][i % 4],
        7,
      ) +
      box(28, 18, 45, 14, "#11121c", 3) +
      box(34, 40, 34, 40, "#131720", 3) +
      box(30, 78, 42, 5, "url(#metal)", 2) +
      box(47, 38, 8, 12, "#bbbcc5", 1) +
      box(39, 60, 23, 16, white, 4) +
      box(59, 61, 8, 10, "none", 4, white) +
      repeat(3, (j) =>
        box(36 + j * 12, 23, 5, 4, j === 1 ? "#9beaff" : white, 2),
      ),
  );
}
const prices = [1699, 1899, 1580, 2199, 1399];
const product = (i) => "全自动咖啡机 " + ["A1", "Pro", "Mini", "S3", "Air"][i];
function item(i, w = 354) {
  return (
    box(0, 0, w, 101, white, 9, border) +
    machine(8, 9, 80, i) +
    text(101, 28, product(i), 15, ink, 600) +
    text(101, 51, "现货　·　企业专享价", 13, gray) +
    text(101, 81, "¥" + prices[i], 20, red, 700) +
    chip(w - 98, 56, 87, "加入清单", ai, white, 31)
  );
}
function chart(w) {
  return (
    box(0, 0, w, 184, white, 9, border) +
    text(14, 26, "近 30 天价格走势", 15, ink, 600) +
    repeat(4, (i) => box(16, 48 + 32 * i, w - 32, 1, border)) +
    [red, "#447cff", "#ffb344"]
      .map(
        (c, i) =>
          '<polyline points="' +
          repeat(
            9,
            (j) =>
              16 +
              (j * (w - 32)) / 8 +
              "," +
              Math.round(78 + i * 20 + 17 * Math.sin(j * 1.7 + i * 3)) +
              " ",
          ) +
          '" stroke="' +
          c +
          '" stroke-width="2" fill="none"/>',
      )
      .join("") +
    repeat(4, (i) =>
      text(14 + (i * (w - 60)) / 3, 168, i * 9 + 1 + " 日", 12, gray),
    )
  );
}
function phone(i, h) {
  const body =
    i < 2
      ? start(i === 1)
      : i === 2
        ? analysis()
        : bubble(
            86,
            [
              "",
              "",
              "",
              "推荐适合办公室的咖啡机",
              "帮我对比这几款商品",
              "对比这两款商品的价格",
              "这款可以先采购后付款吗？",
            ][i],
          ) +
          text(18, 174, "✦　采购管家", 16, ai, 700) +
          (i === 5
            ? group(18, 201, 1, item(0)) +
              group(18, 314, 1, item(1)) +
              group(18, 448, 1, chart(354)) +
              text(18, 678, "A1 价格低 ¥200，Pro 的水箱容量更大。", 15)
            : i === 6
              ? group(18, 198, 1, item(0)) +
                text(18, 345, "企业采购 · 先采后付", 20, ink, 650) +
                ["确认授信额度", "提交采购申请", "审批通过后下单", "按账期结算"]
                  .map(
                    (s, j) =>
                      box(18, 380 + j * 73, 354, 58, light) +
                      text(34, 416 + j * 73, "0" + (j + 1) + "　 " + s, 16) +
                      icon(ChevronRight, 334, 401 + j * 73),
                  )
                  .join("") +
                chip(18, 700, 354, "查看企业额度", ai, white, 42)
              : text(18, 215, "按使用人数、预算与清洁方式筛选后，", 16) +
                text(18, 244, "推荐以下三款全自动咖啡机。", 16) +
                repeat(3, (j) => group(18, 273 + 115 * j, 1, item(j))) +
                chip(18, 625, 354, "加入对比　›", ai, white, 41));
  return (
    header(390) +
    body +
    compose(390, h) +
    (i === 4
      ? box(0, 0, 390, h, "#10121b88", 0) +
        box(0, 313, 390, h - 300, white, 19) +
        mid(195, 352, "选择需要对比的商品", 18, ink, 600) +
        icon(X, 348, 335) +
        repeat(
          5,
          (j) =>
            group(16, 378 + 108 * j, 0.91, item(j)) +
            icon(
              j < 2 ? CircleCheck : Plus,
              345,
              414 + j * 108,
              21,
              j < 2 ? pink : gray,
            ),
        ) +
        chip(20, 940, 350, "开始比价（2）", ai, white, 47)
      : "")
  );
}
for (let i = 0; i < 7; i++) save(5, i, 390, 1028, phone(i, 1028), "url(#soft)");
save(4, 0, 390, 810, phone(0, 810), "url(#soft)");
save(4, 1, 390, 820, phone(3, 820), "url(#soft)");
function workspace(i) {
  const side = ["", "历史对话", "采购询价", "客户服务"][i];
  const x = i ? 406 : 204;
  return (
    group(0, 0, 1, header(1200)) +
    group(
      x,
      65,
      1,
      bubble(0, "帮我推荐两款商用咖啡机", 736) +
        text(0, 70, "✦　采购建议", 18, ai, 650) +
        text(
          0,
          108,
          "结合办公室日均出杯量，优先对比水箱容量、自动清洗和采购成本。",
          17,
        ) +
        text(0, 143, "A1 更适合小型团队，Pro 可减少高峰期加水次数。", 17) +
        group(0, 172, 1, item(0)) +
        group(370, 172, 1, item(1)) +
        chip(0, 297, 140, "对比商品") +
        chip(152, 297, 146, "发起询价", light, gray),
    ) +
    group(x - 12, 0, 1, compose(766, 580)) +
    (i
      ? box(0, 58, 356, 530, light, 0) +
        text(26, 106, side, 22, ink, 650) +
        [
          [],
          [
            "办公室咖啡机采购",
            "批量采购打印纸",
            "会议室设备比价",
            "电脑配件到货时间",
          ],
          [
            "全自动咖啡机 A1",
            "需求数量　　10 台",
            "期望单价　　¥1,600",
            "交货时间　　7 天内",
          ],
          ["企业采购服务", "常见问题", "开票与售后", "物流进度查询"],
        ][i]
          .map(
            (s, j) =>
              box(18, 136 + j * 68, 320, 58, j === 0 ? "#ffeef7" : white) +
              text(36, 171 + j * 68, s, 16, j === 0 ? pink : ink) +
              icon(ChevronRight, 300, 154, 20, gray),
          )
          .join("") +
        chip(
          20,
          490,
          316,
          ["", "新建对话", "提交询价", "联系在线客服"][i],
          ai,
          white,
          44,
        )
      : "")
  );
}
repeat(4, (i) => save(7, i, 1200, 584, workspace(i)));
save(
  4,
  2,
  800,
  716,
  header(800) +
    text(30, 107, "清单选品", 25, ink, 700) +
    text(30, 144, "采购需求　/　标准物料清单.xlsx", 16, gray) +
    chip(612, 103, 151, "重新匹配") +
    repeat(
      3,
      (i) =>
        box(26, 167 + i * 149, 748, 136, light) +
        text(
          46,
          199 + i * 149,
          "0" + (i + 1) + "　" + product(i) + "　　 × 10 台",
          17,
          ink,
          600,
        ) +
        machine(49, 214 + i * 149, 73, i) +
        text(142, 241 + i * 149, "规格匹配　·　企业自营　·　次日达", 15, gray) +
        text(142, 274 + i * 149, "¥" + prices[i], 21, red, 700) +
        chip(623, 230 + i * 149, 122, "已选中　✓", white, pink),
    ) +
    text(36, 674, "已选择 3 项　 /　 共 30 件", 18) +
    chip(603, 640, 170, "加入采购清单", ai, white, 49),
);
save(
  4,
  3,
  800,
  815,
  header(800) +
    text(24, 108, "商品比价", 24, ink, 650) +
    repeat(
      3,
      (i) =>
        box(24 + 254 * i, 134, 241, 133, light) +
        machine(35 + i * 254, 156, 78, i) +
        text(122 + 254 * i, 183, product(i), 13) +
        text(122 + 254 * i, 220, "¥" + prices[i], 19, red, 650),
    ) +
    group(24, 289, 1, chart(752)) +
    [
      ["核心参数", "A1", "Pro", "Mini"],
      ["水箱容量", "1.8 L", "2.4 L", "1.2 L"],
      ["额定功率", "1450 W", "1600 W", "1300 W"],
      ["清洗方式", "自动", "自动", "手动"],
      ["售后保障", "两年", "三年", "两年"],
    ]
      .map(
        (a, j) =>
          box(24, 498 + j * 56, 752, 56, j % 2 ? white : light, 0) +
          a
            .map((s, i) =>
              text(40 + i * 190, 533 + j * 56, s, 17, ink, j ? 400 : 650),
            )
            .join(""),
      )
      .join(""),
);
function tokens(title, icons, labels) {
  return (
    text(24, 41, title, 22, ink, 650) +
    icons
      .map(
        (I, i) =>
          box(24 + i * 198, 68, 178, 105, light) +
          icon(I, 42 + i * 198, 83, 35, pink) +
          text(43 + i * 198, 151, labels[i], 16),
      )
      .join("")
  );
}
save(
  6,
  0,
  650,
  199,
  tokens(
    "企业购 AI 核心视觉元素",
    [MessageCircle, Star],
    ["智能对话", "内容生成引导"],
  ) + group(444, 106, 1.35, logo),
);
save(
  6,
  1,
  650,
  196,
  tokens(
    "企业购 AI 产品矩阵",
    [Scale, FileSearch, ClipboardList],
    ["比价工具", "清单选品", "采购需求"],
  ),
);
save(
  6,
  2,
  650,
  360,
  text(24, 44, "核心配色", 22, ink, 650) +
    ["核心场景主色", "渐变背景色"]
      .map(
        (s, i) =>
          text(24, 89 + i * 134, s, 17) +
          box(24, 105 + i * 134, 602, 63, i ? "url(#soft)" : ai, 8, border) +
          text(24, 194 + i * 134, i ? "#FFFFFF" : "#D647E5", 15, gray) +
          text(
            626,
            194 + i * 134,
            i ? "#FFF6FB" : "#FB201E",
            15,
            gray,
            400,
            "end",
          ),
      )
      .join(""),
);
save(
  6,
  3,
  920,
  686,
  text(26, 47, "场景应用示意", 23, ink, 650) +
    group(26, 74, 0.85, analysis()) +
    group(405, 100, 1.4, logo) +
    text(405, 198, "让采购变得", 43, ai, 700) +
    text(405, 254, "简单高效", 43, ai, 700) +
    group(405, 303, 1.23, item(0)) +
    text(405, 500, "操作状态", 16, gray) +
    [ArrowUp, CircleCheck, Search, Plus]
      .map(
        (I, i) =>
          box(405 + i * 72, 526, 51, 51, light, 26) +
          icon(I, 418 + i * 72, 539, 25, pink),
      )
      .join(""),
);
// 企业会员视觉与权益分层
function badge(i) {
  return [
    '<path d="M10 48L36 22H66L88 44 54 73" fill="none" stroke="#3571ff" stroke-width="11"/><path d="M10 47L49 81 86 49" fill="none" stroke="#ffc02a" stroke-width="11"/>',
    '<path d="M5 34Q4 25 13 30L32 39 46 18Q50 12 54 18L68 39 87 30Q96 25 95 34L85 80H15Z" fill="url(#royal)"/>',
    icon(Ticket, 6, 8, 88, "#ff4223") + mid(50, 59, "28", 21, "#ff4223", 700),
  ][i];
}
const perks = [Trophy, BriefcaseBusiness, Store, Building2, Gift];
const names = ["专属折扣", "企业采购", "专属客服", "发票管理", "会员礼包"];
repeat(3, (i) =>
  save(
    19,
    i,
    420,
    275,
    group(155, 52, 1.1, badge(i)) +
      mid(
        210,
        208,
        ["京东企业会员", "京东 PLUS 企业会员", "京东企业会员日"][i],
        21,
        white,
        550,
      ),
    "#080b14",
  ),
);
save(
  19,
  3,
  1200,
  132,
  perks
    .map(
      (I, i) =>
        box(14 + i * 239, 5, 216, 122, "#080b14", 15) +
        icon(
          I,
          100 + i * 239,
          41,
          47,
          ["#ffc731", "#29acff", "#30a2ff", "#ffab27", "#ff4025"][i],
        ),
    )
    .join(""),
  "#061538",
);
function member(i) {
  const c = [blue, blue, gold][i],
    bg = ["url(#royal)", "url(#navy)", "url(#gold)"][i],
    label = ["京东企业会员", "企业 PLUS 会员", "企业 PLUS 会员"][i];
  return (
    box(0, 0, 390, 730, "#f2f4fa", 0) +
    box(0, 0, 390, 252, bg, 0) +
    text(20, 30, "9:41", 14, white, 600) +
    text(312, 30, "▴▴▴  ▰", 14, white) +
    mid(195, 72, label, 18, white, 600) +
    text(16, 73, "‹", 31, white) +
    icon(Headphones, 346, 53, 21, white) +
    box(16, 98, 358, 134, "#ffffff1c", 13) +
    text(33, 137, i ? "全年预计可省" : "企业专属服务", 17, white, 550) +
    text(32, 183, ["基础会员", "¥12,000", "¥36,000"][i], 34, white, 700) +
    text(
      34,
      211,
      i ? "会员专享折扣与服务" : "升级 PLUS 解锁更多权益",
      14,
      white,
    ) +
    group(259, 109, 1, badge(i ? 1 : 0)) +
    box(14, 248, 362, 97, white, 13) +
    perks
      .map(
        (I, j) =>
          icon(I, 36 + j * 71, 268, 28, c) +
          mid(50 + j * 71, 321, names[j], 13, ink),
      )
      .join("") +
    text(
      20,
      388,
      i ? "已开通 " + (i === 1 ? "6" : "9") + " 大权益" : "采购优惠",
      20,
      ink,
      700,
    ) +
    ["商品折扣", "运费礼包", "专属服务", "采购返券"]
      .map((s, j) =>
        group(
          15 + (j % 2) * 185,
          409 + Math.floor(j / 2) * 104,
          1,
          box(0, 0, 175, 95, white, 12) +
            text(14, 29, s, 15, ink, 600) +
            text(
              14,
              63,
              ["折上 95 折", "每月 6 张", "1 对 1", "满额立减"][j],
              15,
              c,
              600,
            ) +
            icon([Ticket, Truck, Headphones, Wallet][j], 125, 46, 31, c),
        ),
      )
      .join("") +
    box(15, 625, 360, 83, "url(#cream)", 12) +
    text(31, 659, i ? "会员礼遇" : "升级企业 PLUS", 17, "#733e13", 650) +
    text(31, 684, "更多采购权益等你解锁", 13, gold) +
    chip(251, 649, 109, i ? "查看权益" : "立即开通", "#794521", white, 36)
  );
}
repeat(3, (i) => save(22, i, 390, 730, member(i)));
save(
  21,
  0,
  1300,
  1273,
  repeat(3, (i) =>
    group(
      24 + 428 * i,
      42,
      1,
      mid(
        195,
        0,
        ["基础企业会员", "PLUS 会员 · 蓝色", "PLUS 会员 · 金色"][i],
        22,
        white,
        600,
      ) +
        group(0, 28, 1, member(i)) +
        box(0, 774, 390, 414, white, 0) +
        text(18, 825, "企业采购专区", 21, ink, 650) +
        repeat(3, (j) => group(18, 852 + 108 * j, 1, item((j + i) % 3))),
    ),
  ),
  "#061538",
);
save(
  21,
  1,
  660,
  774,
  ["形象焕新", "权益认知", "视觉减负"]
    .map((s, i) =>
      group(
        30,
        42 + i * 246,
        1,
        text(0, 0, s, 24, white, 600) +
          text(
            0,
            40,
            [
              "融入皇冠图形，统一企业会员的品牌识别。",
              "突出开卡优惠与可节省的采购成本。",
              "按权益等级组织信息，减少重复装饰。",
            ][i],
            17,
            "#c6d9ff",
          ) +
          (i === 0
            ? box(0, 67, 600, 136, "url(#navy)") +
              group(234, 67, 1.33, badge(1))
            : repeat(
                3,
                (j) =>
                  box(j * 204, 71, 190, 126, i === 1 ? "url(#cream)" : white) +
                  mid(
                    95 + j * 204,
                    125,
                    i === 1
                      ? ["¥100", "¥180", "¥300"][j]
                      : ["折上 95 折", "运费全免", "专属客服"][j],
                    25,
                    gold,
                    700,
                  ) +
                  mid(
                    95 + j * 204,
                    168,
                    i === 1 ? "企业采购优惠券" : "PLUS 专属权益",
                    15,
                    gold,
                  ),
              )),
      ),
    )
    .join(""),
  "#061538",
);
save(
  20,
  0,
  1250,
  556,
  group(28, 21, 0.7, member(1)) +
    group(331, 21, 0.7, member(2)) +
    group(641, 21, 0.7, member(0)) +
    repeat(
      3,
      (i) =>
        box(947, 21 + i * 176, 275, 159, "url(#cream)", 14) +
        mid(1084, 80 + i * 176, ["¥100", "¥180", "¥300"][i], 36, gold, 700) +
        mid(1084, 114 + i * 176, "企业采购优惠券", 17, gold) +
        chip(995, 132 + i * 176, 178, "立即领取", gold),
    ),
  "#061538",
);
