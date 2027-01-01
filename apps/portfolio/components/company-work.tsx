import { ShotGroup } from "./shot-group";
import { JdBoard } from "./jd-board";
import Image from "next/image";
import "./company-work.css";

const galleries = [
  {
    id: "buyer",
    title: ["AI 采购管家", "AI procurement assistant"],
    summary: [
      "采购员可以直接描述需求，也可以上传一份清单。对话区留在主视野，批量选品、商品匹配和比价结果在旁边展开，方便随时对照原始需求。",
      "Buyers can describe a request or upload a list. The conversation stays in view while they compare matches and prices alongside the original brief.",
    ],
    pages: [
      [4, "对话采购、清单选品与比价", "Chat, sourcing and price comparison"],
      [5, "从提出需求到跟进采购", "Assistant and sourcing tools"],
      [6, "企业购 AI 视觉体系", "Visual identity"],
      [7, "对话与批量选品的布局", "Responsive workspace"],
    ] as const,
  },
  {
    id: "huiyan",
    title: ["京东政企 · 慧言 Agent 平台", "Huiyan Agent platform"],
    summary: [
      "采购运营需要筛商品，履约运营关心订单异常。我把分散的工具收进一个工作台，用搜索和推荐引导用户找到对应功能。诊断页先列问题，再展开受影响的商品和处理建议。",
      "Buyers look for products. Fulfillment teams investigate delayed orders. Search and recommendations bring both groups into one workspace. Reports lead with the issue, then show affected items and next steps.",
    ],
    pages: [
      [10, "慧言工作台", "Huiyan workspace"],
      [14, "搜索与推荐策略", "Search and recommendations"],
      [15, "工作台、对话与诊断报告", "Workspace and reports"],
      [16, "组件库", "Component library"],
    ] as const,
  },
  {
    id: "plus",
    title: ["京东 PLUS 企业会员", "JD PLUS business membership"],
    summary: [
      "企业会员在开通前要比较权益，开通后更关心哪些服务能直接使用。我用蓝色和金色区分基础与 PLUS 身份，统一会员标识、权益卡片和服务入口。",
      "Before joining, customers compare benefits. After joining, they want to use them. Blue and gold distinguish membership tiers across badges, benefit cards and service entry points.",
    ],
    pages: [
      [17, "会员体验路径", "Member journey"],
      [18, "调研与分析", "Research"],
      [19, "会员标识", "Membership tiers"],
      [20, "品牌应用", "Touchpoints"],
      [21, "权益对照", "Benefits"],
      [22, "分层色彩", "Tier colors"],
    ] as const,
  },
];

export function CompanyWork({
  en,
  preview = false,
}: {
  en: boolean;
  preview?: boolean;
}) {
  const i = en ? 1 : 0;
  if (preview) {
    const companies = [
      ["Yoyo Market", "yoyo.png", "#e0fb00"],
      ["Tapbit", "tapbit.png", "#ffbd29"],
      ["Bitget Wallet", "bitget-wallet.png", "#00d9ed"],
      [en ? "JD.com" : "京东", "jd.ico", "#ff3030"],
      [en ? "58.com" : "58同城", "58.jpg", "#ff8014"],
    ];
    return (
      <section className="employers" id="company-work">
        <div className="eyebrow">02 / EXPERIENCE</div>
        <h2>{en ? "Where I’ve worked" : "任职经历"}</h2>
        <ol>
          {companies.map(([name, logo, color]) => (
            <li key={name} style={{ "--brand": color } as React.CSSProperties}>
              <div className="employer-icon" aria-hidden="true">
                <span>
                  <Image
                    src={"/employers/" + logo}
                    width={80}
                    height={80}
                    alt=""
                    unoptimized
                  />
                </span>
              </div>
              <strong>
                {name === "Tapbit" ? (
                  <a
                    className="tapbit-link"
                    href={en ? "/en/work#tapbit" : "/zh/work#tapbit"}
                  >
                    {name}
                  </a>
                ) : (
                  name
                )}
              </strong>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <div id="company-work">
      <section className="consumer-study" id="jd">
        <div className="consumer-meta">
          MOKA　/　08　·　ENTERPRISE PROCUREMENT
        </div>
        <h2>{en ? "JD · Enterprise procurement" : "京东 · 政企采购"}</h2>
        <p className="consumer-note">
          {en
            ? "Buyers compare products and prices, operations teams investigate order issues, and businesses choose membership benefits."
            : "采购员要选品比价，运营人员要排查异常订单，企业客户则要比较会员权益。"}
        </p>
        <div className="case-index">
          {galleries.map(({ id, title }, index) => (
            <a key={id} href={"#" + id}>
              <small>0{index + 1}</small>
              {title[i]}
            </a>
          ))}
        </div>
        {galleries.map(({ id, title, summary, pages }, index) => (
          <div className="flow-group" key={id} id={id}>
            <div className="flow-head">
              <h3>
                <small>0{index + 1}</small>
                {title[i]}
              </h3>
              <p>{summary[i]}</p>
            </div>
            <div className="case-sheets">
              {pages.map(([page, zh, english]) => (
                <JdBoard
                  key={page}
                  page={page}
                  title={en ? english : zh}
                  en={en}
                />
              ))}
            </div>
          </div>
        ))}
      </section>
      <section className="consumer-study" id="wuba-data">
        <div className="consumer-meta">MOKA　/　09　·　DATA PRODUCTS</div>
        <h2>{en ? "58.com · Data products" : "58同城 · 数据产品"}</h2>
        <p className="consumer-note">
          {en
            ? "I worked on the front end of the research portal, WeChat mini program and dashboard editor. The following reconstructions use simulated data."
            : "在 58 同城，我做的是前端开发。主要参与了研报平台、微信小程序和数据大屏的界面与交互实现。以下为概念复原稿，图表使用模拟数据。"}
        </p>
        <div className="flow-group">
          <div className="flow-head">
            <h3>
              <small>01</small>
              {en ? "Data Ark" : "数据方舟"}
            </h3>
            <p>
              {en
                ? "Editors could set who could read each report and schedule email delivery. Readers opened the same mobile report from WeCom, WeChat or their inbox."
                : "编辑上传研报后，可以设置阅读范围、预约邮件发送时间。读者从企业微信、公众号或邮件进入，都能在手机上读正文、看图表。"}
            </p>
          </div>
          <a
            className="insights-link"
            href="/58-insights/index.html#8"
            target="_blank"
            rel="noopener noreferrer"
          >
            {en ? "Explore reports · Chinese" : "体验研报阅读"} ↗
          </a>
          <ShotGroup
            en={en}
            project="wuba"
            desktop={false}
            mobile={true}
            images={[
              "wuba-8",
              "wuba-9",
              "wuba-10",
              "wuba-11",
              "wuba-12",
              "wuba-13",
            ]}
            labels={
              en
                ? [
                    "Library",
                    "Cover",
                    "Migration",
                    "Industries",
                    "Cities",
                    "Share",
                  ]
                : [
                    "研报中心",
                    "月刊封面",
                    "迁徙趋势",
                    "行业结构",
                    "城市榜单",
                    "分享研报",
                  ]
            }
          />
          <div className="wuba-pair">
            <ShotGroup
              en={en}
              project="wuba"
              desktop={true}
              mobile={false}
              images={["wuba-14", "wuba-15"]}
              labels={en ? ["Reports", "Publishing"] : ["研报管理", "发布设置"]}
            />
          </div>
        </div>
        <div className="flow-group">
          <div className="flow-head">
            <h3>
              <small>02</small>
              {en ? "58 Insights" : "58 智数小程序"}
            </h3>
            <p>
              {en
                ? "These concept screens compare population flows, jobs and salaries across eight cities. All figures are simulated."
                : "切换城市，查看人口从哪里来、往哪里去，再对照岗位数、求职人数和平均月薪。图中数据均为模拟值。"}
            </p>
          </div>
          <a
            className="insights-link"
            href="/58-insights/index.html#0"
            target="_blank"
            rel="noopener noreferrer"
          >
            {en ? "Try the mobile prototype · Chinese" : "体验小程序原型"} ↗
          </a>
          <ShotGroup
            en={en}
            project="wuba"
            desktop={false}
            mobile
            images={[
              "wuba-0",
              "wuba-1",
              "wuba-2",
              "wuba-3",
              "wuba-4",
              "wuba-5",
            ]}
            labels={
              en
                ? [
                    "Overview",
                    "Cities",
                    "Origins",
                    "Destinations",
                    "Employment",
                    "Compare cities",
                  ]
                : [
                    "城市概览",
                    "切换城市",
                    "人口流入",
                    "人口流出",
                    "就业观察",
                    "城市对比",
                  ]
            }
          />
        </div>
        <div className="flow-group">
          <div className="flow-head">
            <h3>
              <small>03</small>
              {en ? "BI dashboards" : "BI 数据大屏"}
            </h3>
            <p>
              {en
                ? "The editor supports draggable charts, linked metrics and drill-downs. These two concept dashboards use sample data to explore migration and hiring."
                : "编辑器支持拖放图表、指标联动和明细下钻。下面用两张概念大屏展示人口迁徙和就业供需，切换城市可对照近一年的变化。数据均为模拟值。"}
            </p>
          </div>
          <a
            className="insights-link"
            href="/58-insights/index.html#6"
            target="_blank"
            rel="noopener noreferrer"
          >
            {en ? "Explore both dashboards · Chinese" : "体验两张交互大屏"} ↗
          </a>
          <div className="wuba-pair">
            <ShotGroup
              en={en}
              project="wuba"
              desktop={true}
              mobile={false}
              images={["wuba-16", "wuba-17"]}
              labels={
                en ? ["Canvas", "Data bindings"] : ["大屏布局", "数据联动"]
              }
            />
          </div>{" "}
          <ShotGroup
            en={en}
            project="wuba"
            desktop
            mobile={false}
            images={["wuba-6", "wuba-7"]}
            labels={
              en
                ? ["Population flows", "Jobs and applicants"]
                : ["人口迁徙监测大屏", "就业供需监测大屏"]
            }
          />
        </div>
      </section>
    </div>
  );
}
