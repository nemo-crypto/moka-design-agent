const cities = [
  ["杭州", 12.68, 8.42, 86520, 70600, 9460, 512, 241],
  ["上海", 18.52, 13.74, 129600, 112500, 11300, 655, 190],
  ["深圳", 16.3, 10.56, 108300, 98800, 10530, 459, 410],
  ["广州", 14.73, 11.92, 97500, 104600, 8930, 358, 354],
  ["北京", 15.22, 14.26, 119300, 96700, 11940, 414, 53],
  ["成都", 11.46, 7.98, 70200, 83100, 8270, 110, 205],
  ["武汉", 8.75, 9.62, 63200, 66700, 7830, 325, 188],
  ["南京", 9.26, 8.09, 69000, 63800, 8970, 544, 120],
];
const blue = "#3478ff",
  mint = "#13c8b4",
  cyan = "#49eeff",
  purple = "#9286ff",
  colors = [blue, mint, purple, "#ffb340", "#a4d5ff"];
let city = 0,
  screen = 0;
const $ = document.querySelector("main");
const num = (n) => n.toLocaleString("en-US"),
  sign = (x) => (x > 0 ? "+" : "") + x.toFixed(2);
const svg = (w, h, x) =>
  '<svg width="' +
  w +
  '" height="' +
  h +
  '" viewBox="0 0 ' +
  w +
  " " +
  h +
  '">' +
  x +
  "</svg>";
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const row = (a, b) => '<div class="row">' + a + b + "</div>";
const btn = (label, n) =>
  '<button onclick="go(' + n + ')">' + label + "</button>";
const paths = [
  "M4 20V8l8-5 8 5v12H4M9 20v-6h6v6",
  "M2 8h19l-5-5M22 16H3l5 5",
  "M3 7h18v13H3zM8 7V4h8v3M3 12h18M12 11v3",
  "M4 20V10h5v10zM15 20V4h5v16z",
];
function icon(i) {
  return svg(
    24,
    24,
    '<path d="' +
      paths[i] +
      '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>',
  );
}
function lines(w, h, series, labels, max, inks = [blue, mint], dark = false) {
  const l = 32,
    r = w - 18,
    dy = h - 38,
    dx = (r - l) / (labels.length - 1);
  let grid =
    repeat(
      5,
      (i) =>
        '<path d="M' +
        l +
        " " +
        (12 + (i * dy) / 4) +
        "H" +
        r +
        '" stroke="currentColor" opacity=".12" stroke-dasharray="3 3"/><text x="0" y="' +
        (16 + (i * dy) / 4) +
        '">' +
        (max * (4 - i)) / 4 +
        "</text>",
    ) +
    labels
      .map(
        (s, i) =>
          '<text x="' +
          (l + dx * i) +
          '" y="' +
          (h - 3) +
          '" text-anchor="middle">' +
          s +
          "</text>",
      )
      .join("");
  return svg(
    w,
    h,
    grid +
      series
        .map((a, j) => {
          const pts = a.map((v, i) => [l + dx * i, 12 + dy * (1 - v / max)]),
            d =
              "M" +
              pts[0] +
              pts
                .slice(1)
                .map(
                  ([x, y], i) =>
                    "C" +
                    (x - dx / 2) +
                    " " +
                    pts[i][1] +
                    " " +
                    (x - dx / 2) +
                    " " +
                    y +
                    " " +
                    x +
                    " " +
                    y,
                )
                .join("");
          return (
            '<defs><linearGradient id="g' +
            j +
            '" x2="0" y2="1"><stop stop-color="' +
            inks[j] +
            '" stop-opacity=".28"/><stop offset="1" stop-color="' +
            inks[j] +
            '" stop-opacity="0"/></linearGradient></defs><path d="' +
            d +
            "V" +
            (12 + dy) +
            "H" +
            l +
            'Z" fill="url(#g' +
            j +
            ')"/><path d="' +
            d +
            '" fill="none" stroke="' +
            inks[j] +
            '" stroke-width="2.6"/>' +
            pts
              .map(
                (p) =>
                  '<circle cx="' +
                  p[0] +
                  '" cy="' +
                  p[1] +
                  '" r="3" fill="' +
                  inks[j] +
                  '" stroke="' +
                  (dark ? "#062043" : "white") +
                  '"/>',
              )
              .join("")
          );
        })
        .join(""),
  );
}
function legend(a, b, dark = false) {
  return (
    '<div class="legend"><i style="background:' +
    (dark ? cyan : blue) +
    '"></i>' +
    a +
    '　<i style="background:' +
    (dark ? purple : mint) +
    '"></i>' +
    b +
    "</div>"
  );
}
const months = ["11月", "12月", "1月", "2月", "3月", "4月"];
const industries = ["互联网 / 电商", "制造业", "生活服务", "物流运输", "其他"];
const pct = [32, 24, 19, 15, 10];
function ring(size, dark = false) {
  let a = 0;
  return svg(
    size,
    size,
    pct
      .map((v, i) => {
        const x =
          '<circle cx="50%" cy="50%" r="' +
          size * 0.406 +
          '" fill="none" stroke="' +
          (dark ? [cyan, blue, purple, "#ffbd5b", "#2471aa"] : colors)[i] +
          '" stroke-width="' +
          size * 0.145 +
          '" pathLength="100" stroke-dasharray="' +
          (v - 0.75) +
          ' 100" stroke-dashoffset="' +
          -a +
          '"/>';
        a += v;
        return x;
      })
      .join(""),
  );
}
function bar(name, v, max, label, ink = blue) {
  return (
    '<div class="bar"><span>' +
    name +
    '</span><div><i style="width:' +
    (v * 100) / max +
    "%;background:" +
    ink +
    '"></i></div><b>' +
    label +
    "</b></div>"
  );
}
const panel = (title, content, meta = "") =>
  "<section>" +
  row("<h3>" + title + "</h3>", "<small>" + meta + "</small>") +
  content +
  "</section>";
function monthly(n, r = false) {
  const factors = r
    ? [0.62, 0.8, 0.72, 0.54, 0.81, 0.91, 0.85, 0.7, 0.93, 0.52, 0.8, 1]
    : [0.68, 0.84, 0.74, 0.92, 0.79, 0.87, 0.72, 0.85, 0.57, 0.66, 0.95, 1];
  return factors.map((v) => n * v);
}
const trend = (a, b) =>
  lines(
    320,
    150,
    [monthly(a).slice(-6), monthly(b, true).slice(-6)],
    months,
    20,
  );
const shares = [
  [26, 22, 18, 14, 12, 8],
  [31, 24, 17, 13, 9, 6],
];

function mobile() {
  const [name, inflow, out, jobs, people, pay] = cities[city];
  const hero = (s, v, n) =>
    '<div class="hero">' +
    heroArt() +
    "<span>" +
    s +
    "</span><strong>" +
    v +
    "</strong>" +
    n +
    "</div>";
  const stat = (a, b) => "<div><small>" + a + "</small><b>" + b + "</b></div>";
  let body = "";
  const other = cities.filter((c) => c[0] !== name);
  if (screen === 0)
    body =
      hero(
        "人口净流入 · 万人",
        sign(inflow - out),
        row("流入　" + inflow.toFixed(2), "流出　" + out.toFixed(2)),
      ) +
      panel(
        "人口流动趋势",
        legend("流入", "流出") + trend(inflow, out),
        "近 6 个月 · 万人",
      ) +
      panel(
        "就业概况",
        row(stat("招聘岗位", num(jobs)), stat("求职人数", num(people))) +
          row(
            stat("平均月薪", "¥" + num(pay)),
            stat("岗位 / 求职者", (jobs / people).toFixed(2)),
          ),
        "招聘市场",
      );
  if (screen === 1)
    body =
      '<div class="picker"><h2>选择城市</h2><p>当前城市　' +
      name +
      "</p>" +
      panel(
        "样本城市",
        cities
          .map(
            (c, i) =>
              '<button onclick="pick(' +
              i +
              ')">' +
              row(
                "<b>" + c[0] + "</b>",
                "<span>" +
                  sign(c[1] - c[2]) +
                  " 万人　　 " +
                  (i === city ? "✓" : "›") +
                  "</span>",
              ) +
              "</button>",
          )
          .join(""),
        "人口净流入",
      ) +
      "</div>";
  if (screen === 2 || screen === 3) {
    const f = screen === 2,
      v = f ? inflow : out,
      ink = f ? blue : mint;
    body =
      '<div class="tabs">' +
      btn("流入来源", 2) +
      btn("流出去向", 3) +
      "</div>" +
      hero(
        name + " · " + (f ? "流入" : "流出") + "人口（万人）",
        v.toFixed(2),
        "<span>净流入　" + sign(inflow - out) + " 万人</span>",
      ) +
      panel(
        f ? "主要来源城市" : "主要去向城市",
        shares[f ? 0 : 1]
          .map((p, i) => bar(other[f ? i : 6 - i][0], p, 32, p + "%", ink))
          .join(""),
        "占比",
      ) +
      panel(
        "首位城市",
        row(
          "<b>" +
            (f ? other[0][0] : name) +
            "　→　" +
            (f ? name : other[6][0]) +
            "</b>",
          "约 " + num(Math.round(v * 100 * shares[f ? 0 : 1][0])) + " 人",
        ),
        "当月",
      );
  }
  if (screen === 4)
    body =
      hero(
        "在招岗位 · 个",
        num(jobs),
        row("求职者　" + num(people), "月薪　¥" + num(pay)),
      ) +
      panel(
        "岗位行业分布",
        '<div class="ring">' +
          ring(126) +
          "<div>" +
          industries
            .map((v, i) =>
              row(
                '<span><i style="background:' +
                  colors[i] +
                  '"></i>' +
                  v +
                  "</span>",
                pct[i] + "%",
              ),
            )
            .join("") +
          "</div></div>",
        "按岗位数",
      ) +
      panel(
        "招聘与求职",
        legend("岗位", "求职者") + trend(jobs / 10000, people / 10000),
        "万人 / 万个",
      );
  if (screen === 5)
    body =
      panel(
        "城市净流入",
        [...cities]
          .sort((a, b) => b[1] - b[2] - a[1] + a[2])
          .map((c) =>
            bar(
              c[0],
              Math.abs(c[1] - c[2]),
              6,
              sign(c[1] - c[2]),
              c[1] < c[2] ? "#ff8862" : blue,
            ),
          )
          .join(""),
        "万人",
      ) +
      panel(
        "就业数据对比",
        '<div class="table">' +
          [
            ["城市", "岗位数", "求职人数", "平均月薪"],
            ...[cities[city], ...other.slice(0, 3)].map((c) => [
              c[0],
              num(c[3]),
              num(c[4]),
              "¥" + num(c[5]),
            ]),
          ]
            .flat()
            .map((s) => "<span>" + s + "</span>")
            .join("") +
          "</div>",
        "元 / 月",
      );
  return (
    '<div class="phone s' +
    screen +
    '">' +
    row("<b>9:41</b>", "<b>▴▴　◒　▰</b>") +
    "<header>" +
    btn(screen === 1 ? "‹ 返回" : name + " ﹀", screen === 1 ? 0 : 1) +
    "<b>58 智数</b><em>•••　│　◉</em></header>" +
    row(
      "<h2>" +
        [
          "城市概览",
          "城市切换",
          "人口流动",
          "人口流动",
          "就业观察",
          "城市对比",
        ][screen] +
        "</h2>",
      "<small>2018 年 4 月 · 模拟数据</small>",
    ) +
    body +
    "<nav>" +
    ["概览", "流动", "就业", "对比"]
      .map((a, i) => btn(icon(i) + a, [0, 2, 4, 5][i]))
      .join("") +
    "</nav></div>"
  );
}
function pick(i) {
  city = i;
  go(0);
}
function go(i) {
  location.hash = i;
  render();
}
function render() {
  screen = /^#([0-9]|1[0-7])$/.test(location.hash)
    ? Number(location.hash.slice(1))
    : 0;
  $.innerHTML =
    screen < 6
      ? mobile()
      : screen < 8
        ? board()
        : screen < 14
          ? report(screen)
          : screen < 16
            ? admin()
            : studio();
  fit();
}
function fit() {
  const small = screen < 6 || (screen >= 8 && screen < 14),
    w = small ? 390 : 1600,
    h = small ? 844 : 900;
  $.style.cssText =
    "width:" +
    w +
    "px;height:" +
    h +
    "px;transform:scale(" +
    Math.min(innerWidth / w, innerHeight / h) +
    ")";
}
onresize = fit;
onhashchange = render;
function routes() {
  const [name, , , , , , x, y] = cities[city];
  const others = cities.filter((c) => c[0] !== name);
  let mesh =
    repeat(
      21,
      (i) =>
        '<ellipse cx="386" cy="248" rx="' +
        i * 25 +
        '" ry="' +
        i * 14 +
        '" fill="none" stroke="#269cfe" opacity="' +
        (i % 5 ? 0.09 : 0.28) +
        '" />',
    ) +
    repeat(
      44,
      (i) =>
        '<path d="M386 248l' +
        Math.cos((i * Math.PI) / 22) * 560 +
        " " +
        Math.sin((i * Math.PI) / 22) * 402 +
        '" stroke="#299ae9" opacity=".1"/>',
    );
  mesh += repeat(2500, (i) => {
    const a = i * 3.113,
      b = 30 + Math.sin(i * 22) * 20 + (i % 260),
      r = Math.sin(i * 5) * 0.7 + 1.2;
    return (
      '<circle cx="' +
      (380 + 1.42 * Math.sin(a) * b) +
      '" cy="' +
      (230 + 0.82 * Math.cos(a) * b) +
      '" r="' +
      r +
      '" opacity=".23" fill="#33bcff"/>'
    );
  });
  const arcs = others
    .slice(0, 6)
    .map((c, i) => {
      const tx = c[6],
        ty = c[7],
        mid = (tx + x) / 2,
        top = Math.max(3, Math.min(ty, y) - 120),
        d = "M" + tx + " " + ty + "Q" + mid + " " + top + " " + x + " " + y;
      return (
        '<path d="' +
        d +
        '" fill="none" stroke="#42bfff" stroke-width="5" opacity=".18"/><path d="' +
        d +
        '" fill="none" stroke="#58edff" stroke-width="1.5"/><path class="dash" d="' +
        d +
        '" fill="none" stroke="white" stroke-dasharray="13 99" stroke-width="3"/>'
      );
    })
    .join("");
  const dots = cities
    .map(
      ([n, , , , , , a, b], i) =>
        '<g onclick="pickBoard(' +
        i +
        ')" style="cursor:pointer" transform="translate(' +
        a +
        " " +
        b +
        ')"><ellipse rx="' +
        (i === city ? 68 : 31) +
        '" ry="' +
        (i === city ? 25 : 11) +
        '" stroke="#26deff" fill="#09bfff33"/><ellipse rx="20" ry="6" fill="#01e4ff88"/><path d="M-13 0L-22 -64H22L13 0" fill="url(#beam)" opacity="' +
        (i === city ? 1 : 0.32) +
        '"/><circle r="5" fill="white"/><text y="29" text-anchor="middle" style="font-weight:700;font-size:17px;fill:white;opacity:1">' +
        n +
        "</text></g>",
    )
    .join("");
  return svg(
    750,
    470,
    '<defs><linearGradient id="beam" x2="0" y2="1"><stop stop-color="#09dcff" stop-opacity="0"/><stop offset="1" stop-color="#29faff"/></linearGradient></defs>' +
      mesh +
      cities
        .map(
          (c, i) =>
            '<g transform="translate(' +
            c[6] +
            " " +
            c[7] +
            ")scale(" +
            (city === i ? 0.77 : 0.37) +
            ')">' +
            towers() +
            "</g>",
        )
        .join("") +
      arcs +
      dots,
  );
}
function jobsPlot() {
  return svg(
    750,
    440,
    "<defs>" +
      [cyan, purple]
        .map(
          (c, i) =>
            '<linearGradient id="bar' +
            i +
            '" x2="0" y2="1"><stop stop-color="' +
            c +
            '"/><stop offset="1" stop-color="' +
            c +
            '" stop-opacity=".13"/></linearGradient>',
        )
        .join("") +
      "</defs>" +
      repeat(
        8,
        (i) =>
          '<path d="M50 ' +
          (26 + i * 50) +
          'h680" stroke="#356190" stroke-dasharray="4 6"/><text x="14" y="' +
          (31 + i * 50) +
          '">' +
          (14 - i * 2) +
          "</text>",
      ) +
      cities
        .map(
          (c, i) =>
            '<g onclick="pickBoard(' +
            i +
            ')" style="cursor:pointer" transform="translate(' +
            (67 + i * 85) +
            ' 376)">' +
            (i === city
              ? '<rect x="-12" y="-350" width="76" height="350" fill="#378bff22" rx="6"/>'
              : "") +
            [3, 4]
              .map(
                (j, k) =>
                  '<rect x="' +
                  k * 27 +
                  '" y="' +
                  -c[j] / 400 +
                  '" width="21" height="' +
                  c[j] / 400 +
                  '" fill="url(#bar' +
                  k +
                  ')"/><path d="M' +
                  k * 27 +
                  " " +
                  -c[j] / 400 +
                  'l5 -5h21l-5 5Z" fill="#d8ffff"/><path fill="#589aff77" d="M' +
                  (21 + k * 27) +
                  " 0v-" +
                  c[j] / 400 +
                  "l5 -5v" +
                  c[j] / 400 +
                  'Z"/>',
              )
              .join("") +
            '<text x="24" y="32" text-anchor="middle">' +
            c[0] +
            "</text></g>",
        )
        .join(""),
  );
}
function pickBoard(i) {
  city = i;
  render();
}
function board(screenMode = screen) {
  const flow = screenMode === 6,
    [name, a, b, j, p, salary] = cities[city],
    other = cities.filter((c) => c[0] !== name);
  const rank = (arr, col, unit, ink) =>
    arr
      .slice(0, 6)
      .map((c, i) =>
        bar(
          "0" + (i + 1) + "　" + c[0],
          c[col],
          arr[0][col],
          c[col] + unit,
          ink,
        ),
      )
      .join("");
  const sort = (k) => [...cities].sort((a, b) => b[k] - a[k]);
  const streams = (reverse) =>
    shares[reverse ? 1 : 0]
      .map((v, i) =>
        bar(
          "0" + (i + 1) + "　" + other[reverse ? 6 - i : i][0],
          v,
          32,
          v + "%",
          reverse ? purple : cyan,
        ),
      )
      .join("");

  const chart = (w, h, x, y) =>
    lines(
      w,
      h,
      [monthly(x), monthly(y, true)],
      ["5", "6", "7", "8", "9", "10", "11", "12", "1", "2", "3", "4"],
      20,
      [cyan, purple],
      true,
    );
  const totals = flow
    ? [
        ["人口流入", a.toFixed(2), "万人"],
        ["人口流出", b.toFixed(2), "万人"],
        ["净流入", sign(a - b), "万人"],
        ["样本城市", "08", "座"],
      ]
    : [
        ["招聘岗位", num(j), "个"],
        ["求职人数", num(p), "人"],
        ["平均月薪", num(salary), "元"],
        ["岗位 / 求职者", (j / p).toFixed(2), ""],
      ];
  const mid = flow ? routes() : jobsPlot();
  const side = flow
    ? panel("流入来源 TOP 6", streams(false), "占比") +
      panel("流出去向 TOP 6", streams(true), "占比")
    : panel("平均月薪 TOP 6", rank(sort(5), 5, "", cyan), "元 / 月") +
      panel(
        "岗位行业构成",
        '<div class="ring">' +
          ring(144, true) +
          "<div>" +
          industries
            .map((v, i) =>
              row(
                '<span><i style="background:' +
                  [cyan, blue, purple, "#ffbd5b", "#2471aa"][i] +
                  '"></i>' +
                  v +
                  "</span>",
                pct[i] + "%",
              ),
            )
            .join("") +
          "</div></div>",
        name,
      );
  const right = flow
    ? panel("样本城市 · 流入排名", rank(sort(1), 1, "", cyan), "万人") +
      panel(
        "净流入对比",
        [...cities]
          .sort((c, d) => d[1] - d[2] - c[1] + c[2])
          .map((c) => row(c[0], "<b>" + sign(c[1] - c[2]) + "</b>"))
          .join(""),
        "万人",
      )
    : panel("招聘需求 TOP 6", rank(sort(3), 3, "", purple), "个") +
      panel(
        "供需比对比",
        cities
          .map((c) => row(c[0], "<b>" + (c[3] / c[4]).toFixed(2) + "</b>"))
          .join(""),
        "岗位 / 求职者",
      );
  return (
    '<div class="bi"><header><b>58 智数　 /　 CITY INSIGHTS</b><h1>城市' +
    (flow ? "人口迁徙" : "就业供需") +
    '监测大屏</h1><span>2018.04　·　模拟数据　 ◉</span></header><div class="choose">' +
    cities
      .map(
        (c, i) =>
          '<button class="' +
          (city === i ? "on" : "") +
          '" onclick="pickBoard(' +
          i +
          ')">' +
          c[0] +
          "</button>",
      )
      .join("") +
    btn(flow ? "就业供需　→" : "人口迁徙　→", flow ? 7 : 6) +
    '</div><div class="metrics">' +
    totals
      .map(
        ([k, v, u], i) =>
          "<div><small>" +
          name +
          "　/　" +
          k +
          "</small><strong>" +
          v +
          "</strong>" +
          u +
          (i < 2 ? spark(i, flow) : "") +
          "</div>",
      )
      .join("") +
    '</div><div class="layout"><aside>' +
    side +
    '</aside><div class="center">' +
    panel(
      flow ? name + " · 人口流入路径" : "八城就业供需",
      mid,
      flow ? "城市关系示意 · 非地理底图" : "青色 岗位 / 紫色 求职者 · 万",
    ) +
    panel(
      name + " · 十二个月趋势",
      chart(735, 110, flow ? a : j / 1e4, flow ? b : p / 1e4),
      flow ? "青色 流入 / 紫色 流出 · 万人" : "青色 岗位 / 紫色 求职者 · 万",
    ) +
    "</div><aside>" +
    right +
    "</aside></div></div>"
  );
}
render();
