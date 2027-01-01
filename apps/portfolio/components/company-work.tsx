import { SalaryDemo } from "./salary-demo";
import { JdBoard } from "./jd-board";
import Image from "next/image";
import "./company-work.css";

const galleries = [
  {
    id: "buyer",
    start: 4,
    title: ["AI 采购管家", "AI procurement assistant"],
    summary: [
      "采购员可以直接描述需求，也可以上传一份清单。对话区留在主视野，批量选品、商品匹配和比价结果在旁边展开，方便随时对照原始需求。",
      "Buyers can describe a request or upload a list. The conversation stays in view while they compare matches and prices alongside the original brief.",
    ],
    pages: [
      ["对话采购、清单选品与比价", "Chat, sourcing and price comparison"],
      ["从提出需求到跟进采购", "Assistant and sourcing tools"],
      ["企业购 AI 视觉体系", "Visual identity"],
      ["对话与批量选品的布局", "Responsive workspace"],
    ],
  },
  {
    id: "huiyan",
    start: 10,
    title: ["京东政企 · 慧言 Agent 平台", "Huiyan Agent platform"],
    summary: [
      "采购运营需要筛商品，履约运营关心订单异常。我把分散的工具收进一个工作台，用搜索和推荐引导用户找到对应功能。诊断页先列问题，再展开受影响的商品和处理建议。",
      "Buyers look for products. Fulfillment teams investigate delayed orders. Search and recommendations bring both groups into one workspace. Reports lead with the issue, then show affected items and next steps.",
    ],
    pages: [
      ["慧言工作台", "Huiyan workspace"],
      ["业务目标 · 预期提升", "Target increases"],
      ["四类运营角色", "User roles"],
      ["使用障碍", "Discoverability"],
      ["搜索与推荐策略", "Search and recommendations"],
      ["工作台、对话与诊断报告", "Workspace and reports"],
      ["组件库", "Component library"],
    ],
  },
  {
    id: "plus",
    start: 17,
    title: ["京东 PLUS 企业会员", "JD PLUS business membership"],
    summary: [
      "企业会员在开通前要比较权益，开通后更关心哪些服务能直接使用。我用蓝色和金色区分基础与 PLUS 身份，统一会员标识、权益卡片和服务入口。",
      "Before joining, customers compare benefits. After joining, they want to use them. Blue and gold distinguish membership tiers across badges, benefit cards and service entry points.",
    ],
    pages: [
      ["会员体验路径", "Member journey"],
      ["调研与分析", "Research"],
      ["会员标识", "Membership tiers"],
      ["品牌应用", "Touchpoints"],
      ["权益对照", "Benefits"],
      ["分层色彩", "Tier colors"],
      ["上线后的业务数据", "Reported results"],
    ],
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
              <strong>{name}</strong>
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
          MOKA　/　07　·　ENTERPRISE PROCUREMENT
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
        {galleries.map(({ id, title, start, summary, pages }, index) => (
          <div className="flow-group" key={id} id={id}>
            <div className="flow-head">
              <h3>
                <small>0{index + 1}</small>
                {title[i]}
              </h3>
              <p>{summary[i]}</p>
            </div>
            <div className="case-sheets">
              {pages.map((caption, offset) => (
                <JdBoard
                  key={offset}
                  page={start + offset}
                  title={caption[i]}
                  en={en}
                />
              ))}
            </div>
          </div>
        ))}
      </section>
      <section className="consumer-study" id="wuba-data">
        <div className="consumer-meta">MOKA　/　08　·　DATA PRODUCTS</div>
        <h2>{en ? "58.com · Data products" : "58同城 · 数据产品"}</h2>
        <p className="consumer-note">
          {en
            ? "I worked on the front end of the research portal, WeChat mini program and dashboard editor."
            : "在 58 同城，我做的是前端开发。主要参与了研报平台、微信小程序和数据大屏的界面与交互实现。"}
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
        </div>
        <div className="flow-group">
          <div className="flow-head">
            <h3>
              <small>02</small>
              {en ? "58 Insights" : "58 智数小程序"}
            </h3>
            <p>
              {en
                ? "The mini program showed workforce movements and salary changes by province. Select a province in this example to compare two months."
                : "小程序按省份展示劳动力流动和薪资变化。下面选取薪资对比这个场景，点选省份，就能看到两个月的平均月薪和变化幅度。"}
            </p>
          </div>
          <SalaryDemo en={en} />
        </div>
        <div className="flow-group">
          <div className="flow-head">
            <h3>
              <small>03</small>
              {en ? "BI dashboard editor" : "BI 大屏编辑器"}
            </h3>
            <p>
              {en
                ? "Operators could drag charts and metric cards onto a canvas, configure them and open the records behind an indicator."
                : "运营同事可以把图表和指标卡拖到画布上，调整布局和展示参数。更新指标时，关联图表同步刷新，点击指标还能查看明细。"}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
