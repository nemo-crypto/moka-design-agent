function towers() {
  return (
    '<defs><linearGradient id="glass" x2="0" y2="1"><stop stop-color="#acfaff"/><stop offset=".35" stop-color="#47baff"/><stop offset="1" stop-color="#2458fa"/></linearGradient></defs>' +
    repeat(
      7,
      (i) =>
        '<ellipse rx="' +
        (67 + i * 13) +
        '" ry="' +
        (25 + i * 5) +
        '" cy="6" stroke="#73ecff" stroke-opacity="' +
        (0.8 - i * 0.1) +
        '" fill="#008aff0b"/>',
    ) +
    repeat(
      4,
      (i) =>
        '<path d="M-71 ' +
        i * 5 +
        'l71 -26 71 26 -71 26Z" fill="#266dfb99" stroke="#7edfff"/>',
    ) +
    [
      [-43, -4, 28],
      [-21, -9, 49],
      [12, -11, 68],
      [31, -3, 37],
      [50, 2, 17],
      [-5, 0, 93],
      [-29, 6, 27],
      [14, 8, 38],
      [-6, 14, 23],
    ]
      .map(
        ([x, y, h]) =>
          '<g transform="translate(' +
          x +
          " " +
          y +
          ')"><path d="M-10 0v-' +
          h +
          "l10 4v" +
          h +
          'Z" fill="url(#glass)"/><path d="M0 4v-' +
          h +
          "l10 -4v" +
          h +
          'Z" fill="#1153d9" stroke="#65cfff" stroke-width=".6"/><path d="M-10 -' +
          h +
          'l10 -4 10 4 -10 4Z" fill="#d6ffff"/>' +
          repeat(
            Math.floor(h / 4),
            (i) =>
              '<path d="M-9 -' +
              i * 4 +
              'l9 3.5 9 -3.5" stroke="#b2ffff77" fill="none" stroke-width=".7"/>',
          ) +
          "</g>",
      )
      .join("") +
    '<path d="M-111 21Q-59 -71 92 -67Q120 -63 74 -26" fill="none" stroke="#bcffff" stroke-width="1.3"/><circle cx="74" cy="-26" r="3" fill="white"/><circle cx="-65" cy="-24" r="3" fill="#fff"/>'
  );
}
function skyline() {
  return svg(
    355,
    140,
    '<g transform="translate(268 100) scale(.92)">' + towers() + "</g>",
  );
}
function spark(i, flow = false) {
  const pts = monthly(
    [cities[city][flow ? 1 : 3], cities[city][flow ? 2 : 4]][i % 2],
    i % 2,
  );
  const values = pts;
  const lo = Math.min(...values),
    span = Math.max(...values) - lo || 1;
  const d = values
    .map(
      (v, j) =>
        (j ? "L" : "M") + (j * 10 + 2) + " " + (43 - (35 * (v - lo)) / span),
    )
    .join("");
  return svg(
    116,
    52,
    '<path d="' +
      d +
      'V52H2Z" fill="#00ceff22"/><path d="' +
      d +
      '" fill="none" stroke="' +
      (i % 2 ? purple : cyan) +
      '" stroke-width="2"/>',
  );
}
const issues = ["城市人才流动月报", "重点行业招聘观察", "八城岗位需求排行"];
function report(pageId) {
  const screen = pageId;
  const cover =
    '<div class="cover"><small>58 RESEARCH　 /　 04</small><h1>城市人才<br>流动月报</h1>2018 年 4 月' +
    skyline() +
    "</div>";
  const cards = issues
    .map((s, i) =>
      btn(
        '<div class="miniArt">' +
          skyline() +
          "</div><b>" +
          s +
          "</b><p>2018.04　 ·　 " +
          ["人口迁徙", "行业洞察", "就业数据"][i] +
          "</p>",
        [9, 11, 12][i],
      ),
    )
    .join("");
  const chapters = ["人口从哪里来？", "哪些行业在招人？", "哪里岗位更多？"];
  const page = screen - 10;
  const chapter = chapters
    .map((s, i) => btn("0" + (i + 1) + "　　 " + s + "　　　　 ›", 10 + i))
    .join("");
  const plot =
    page === 0
      ? legend("流入", "流出") + trend(12.68, 8.42)
      : page === 1
        ? ring(164) +
          industries
            .map((s, i) => bar(s, pct[i], 35, pct[i] + "%", colors[i]))
            .join("")
        : [...cities]
            .sort((a, b) => b[3] - a[3])
            .map((c) => bar(c[0], c[3], 130000, num(c[3])))
            .join("");
  const content = [
    '<h1>研报中心</h1><div class="sub">城市与行业　 /　 2018 春季刊</div>' +
      btn(cover, 9) +
      '<h2>本月精选</h2><div class="library">' +
      cards +
      "</div>",
    cover + '<h2>本期目录</h2><div class="chapters">' + chapter + "</div>",
    '<div class="kicker">CHAPTER　0' +
      (page + 1) +
      "　 /　 03</div><h1>" +
      chapters[page] +
      '</h1><div class="sub">' +
      [
        "杭州 · 近半年人口流动 / 万人",
        "杭州 · 新增岗位行业分布",
        "样本城市 · 新增岗位 / 个",
      ][page] +
      '</div><div class="plot">' +
      plot +
      "</div><h2>本期观察</h2><p>" +
      [
        "4 月杭州流入 12.68 万人，流出 8.42 万人。两者相差 4.26 万人，约占当月流入人数的三分之一。",
        "互联网与电商贡献了近三分之一的新增岗位。加上制造业，两类岗位合计占比达到 56%。",
        "按新增岗位数排序，上海在八座样本城市中排名第一。横条长度以相同的基准计算，方便逐城比较。",
      ][page] +
      "</p>",
    '<div class="poster">' +
      cover +
      "<h2>杭州 · 4 月净流入</h2><strong>+4.26 <small>万人</small></strong>" +
      trend(12.68, 8.42) +
      "<p>58 数据方舟　 /　 城市观察</p></div><h2>分享研报</h2><p>企业微信　　　微信好友　　　邮件</p>",
  ][screen < 10 ? screen - 8 : screen === 13 ? 3 : 2];
  return (
    '<div class="reader r' +
    screen +
    '"><header>' +
    btn("‹", screen === 8 ? 14 : screen - 1) +
    "数据方舟<span>•••　◉</span></header>" +
    content +
    "<footer>" +
    btn(
      [
        "阅读本期",
        "开始阅读",
        "下一章　→",
        "下一章　→",
        "分享研报",
        "返回研报中心",
      ][screen - 8],
      screen === 13 ? 8 : screen + 1,
    ) +
    "</footer></div>"
  );
}
function admin() {
  const list = screen === 14;
  const body = list
    ? '<div class="summary">' +
      ["累计阅读", "本月新增读者", "研报分享"]
        .map(
          (s, i) =>
            "<article>" +
            s +
            "<h1>" +
            ["128,459", "3,278", "9,516"][i] +
            "</h1>" +
            spark(i % 2) +
            "</article>",
        )
        .join("") +
      "</div><article><h2>阅读趋势</h2>" +
      lines(
        1180,
        220,
        [monthly(17000), monthly(9500, true)],
        ["5", "6", "7", "8", "9", "10", "11", "12", "1", "2", "3", "4"],
        20000,
      ) +
      "<p>蓝色　阅读次数　　　　绿色　独立读者</p></article><article><h2>近期研报</h2>" +
      issues
        .map((s, i) =>
          row(
            "<b>" + s + "</b>",
            "2018.04.2" +
              (8 - i) +
              "　　　已发布　　　　 " +
              num(15260 - i * 2764) +
              " 次阅读　　　　　 " +
              btn("查看", [9, 11, 12][i]),
          ),
        )
        .join("") +
      "</article>"
    : '<article class="settings"><h2>发布设置</h2>' +
      ["研报标题", "内容分类", "阅读权限", "推送渠道", "定时发送"]
        .map(
          (s, i) =>
            s +
            "<p>" +
            [
              "城市人才流动月报 · 2018 年 4 月",
              "城市观察　 /　人口迁徙",
              "指定部门　　 人力资源部　 ×　　 市场部　 ×",
              "☑ 企业微信　　　　 ☑ 公众号　　　　 ☑ 邮件",
              "2018 / 04 / 28　　 09 : 00",
            ][i] +
            "</p>",
        )
        .join("") +
      '</article><div class="preview">' +
      report(9) +
      "</div>";
  return (
    '<div class="admin"><aside>58　数据方舟<p>工作空间</p><b>研报管理</b>阅读分析<br>订阅用户<br>消息记录<p>管理</p>部门权限<br>推送设置</aside><header><h2>研报管理　 /　' +
    (list ? "数据概览" : "新建研报") +
    "</h2>" +
    btn(list ? "＋　新建研报" : "返回列表", list ? 15 : 14) +
    "</header>" +
    body +
    "</div>"
  );
}
function studio() {
  const data = screen === 17;
  const canvas = board(data ? 7 : 6);
  const fields = data
    ? [
        "数据源 / 城市就业月表",
        "维度 / 城市名称",
        "系列 A / 新增岗位",
        "系列 B / 求职人数",
        "聚合方式 / 求和",
        "联动目标 / 城市指标",
        "触发方式 / 点击",
      ]
    : [
        "组件 / 城市关系图",
        "位置 / X 405　Y 224",
        "尺寸 / 790 × 482",
        "图层 / 迁徙路径",
        "线型 / 弧形流光",
        "节点 / 立体城市",
        "动效 / 循环播放",
      ];
  return (
    '<div class="studio"><header><b>58　INSIGHTS　 /　 可视化编辑器</b>未命名画布　 ·　 1600 × 900　 /　 64% ' +
    btn("预览大屏　↗", data ? 7 : 6) +
    '</header><aside><b>图表组件</b><div class="widgets">' +
    ["面积图", "环形图", "柱状图", "折线图", "关系图", "条形图"]
      .map(
        (s, i) =>
          "<div>" +
          svg(
            88,
            58,
            [
              '<path d="M5 48L20 20 40 31 61 8 84 25V53H5" fill="#397eff"/>',
              '<circle cx="44" cy="29" r="19" stroke="#53e4ff" stroke-width="10" stroke-dasharray="82 10" fill="none"/>',
              repeat(
                5,
                (j) =>
                  '<rect x="' +
                  (6 + j * 16) +
                  '" y="' +
                  (30 - j * 6) +
                  '" width="10" height="' +
                  (22 + j * 6) +
                  '" fill="#477aff"/>',
              ),
              '<path d="M4 46L24 16 39 34 68 10 84 24" stroke="#58eafa" fill="none" stroke-width="3"/>',
              '<g transform="translate(44 37)scale(.35)">' + towers() + "</g>",
              repeat(
                4,
                (j) =>
                  '<rect x="8" y="' +
                  (6 + j * 13) +
                  '" width="' +
                  (72 - j * 13) +
                  '" height="7" fill="#598bff"/>',
              ),
            ][i],
          ) +
          s +
          "</div>",
      )
      .join("") +
    '</div><b>图层　 /　 08</b><p>◈　指标组</p><p>◈　城市选择器</p><p class="active">◈　' +
    (data ? "供需对比" : "城市关系图") +
    '</p><p>◈　年度趋势</p><p>◈　城市排名</p></aside><aside class="properties">' +
    row(btn("布局样式", 16), btn("数据联动", 17)) +
    fields
      .map((s) => s.split(" / ")[0] + "<p>" + s.split(" / ")[1] + "</p>")
      .join("") +
    '</aside><div class="canvas">' +
    canvas +
    '<div class="selection"></div></div></div>'
  );
}
function heroArt() {
  if (screen === 4)
    return svg(
      355,
      140,
      '<defs><linearGradient id="column" x2="0" y2="1"><stop stop-color="#87faff"/><stop offset="1" stop-color="#42aaff" stop-opacity=".1"/></linearGradient></defs>' +
        repeat(6, (i) => {
          let h = [31, 51, 45, 73, 87, 109][i];
          return (
            '<g transform="translate(' +
            (197 + i * 25) +
            " " +
            (131 - h) +
            ')"><path fill="url(#column)" d="M0 0h15v' +
            h +
            'H0Z"/><path fill="#fff" d="M0 0l5 -4h15l-5 4Z"/><path fill="#1950cbaa" d="M15 0l5 -4v' +
            h +
            'l-5 4Z"/></g>'
          );
        }),
    );
  if (screen !== 2 && screen !== 3) return skyline();
  return svg(
    355,
    140,
    repeat(5, (i) => {
      const x = 186 + i * 36,
        y = [65, 26, 12, 24, 49][i];
      return (
        '<path d="M259 97 Q' +
        x +
        " 103 " +
        x +
        " " +
        y +
        '" stroke="#aeffff" stroke-width="1.4" fill="none"/><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="9" fill="#8dffff55"/><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="3" fill="white"/><path transform="translate(' +
        x +
        " " +
        (y + 14) +
        ") rotate(" +
        (screen === 2 ? 180 : 0) +
        ')" fill="white" d="M0 -5l4 8 -4 -2 -4 2Z"/>'
      );
    }) +
      '<g transform="translate(259 102)scale(.46)">' +
      towers() +
      "</g>",
  );
}
