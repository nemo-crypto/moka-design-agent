import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import "./company-work.css";

const galleries = [
  {
    id: "buyer", start: 4,
    title: ["AI 采购管家", "AI procurement assistant"],
    summary: ["采购员可以直接描述需求，也可以上传一份清单。对话区留在主视野，批量选品、商品匹配和比价结果在旁边展开，方便随时对照原始需求。", "Buyers can describe a request or upload a list. The conversation stays in view while they compare matches and prices alongside the original brief."],
    pages: [
      ["采购痛点与需求", "Buyer needs"], ["采购助手与选品入口", "Assistant and sourcing tools"],
      ["企业购 AI 视觉体系", "Visual identity"], ["对话与批量选品的布局", "Responsive workspace"],
    ],
  },
  {
    id: "huiyan", start: 10,
    title: ["京东政企 · 慧言 Agent 平台", "Huiyan Agent platform"],
    summary: ["采购运营需要筛商品，履约运营关心订单异常。我把分散的工具收进一个工作台，用搜索和推荐引导用户找到对应功能。诊断页先列问题，再展开受影响的商品和处理建议。", "Buyers look for products. Fulfillment teams investigate delayed orders. Search and recommendations bring both groups into one workspace. Reports lead with the issue, then show affected items and next steps."],
    pages: [
      ["项目背景", "Context"], ["用户与业务目标", "Goals"], ["四类运营角色", "User roles"],
      ["工具入口与发现难点", "Discoverability"], ["搜索与推荐策略", "Search and recommendations"],
      ["工作台、对话与诊断报告", "Workspace and reports"], ["组件库", "Component library"],
    ],
  },
  {
    id: "plus", start: 17,
    title: ["京东 PLUS 企业会员", "JD PLUS business membership"],
    summary: ["企业会员在开通前要比较权益，开通后更关心哪些服务能直接使用。我用蓝色和金色区分基础与 PLUS 身份，统一会员标识、权益卡片和服务入口。", "Before joining, customers compare benefits. After joining, they want to use them. Blue and gold distinguish membership tiers across badges, benefit cards and service entry points."],
    pages: [
      ["会员体验路径", "Member journey"], ["调研与分析", "Research"], ["会员分层", "Membership tiers"],
      ["品牌应用", "Touchpoints"], ["权益对照", "Benefits"], ["分层色彩", "Tier colors"], ["设计验证", "Evaluation"],
    ],
  },
];

const restaurant = [
  ["点菜宝", "Handheld ordering", "服务员一手拿设备，一手还要忙着上菜。我把开台、点餐、加菜、催菜和结账按使用顺序排列，调整高频按钮的点击范围，区分已下单的菜品和刚加的菜。", "Servers often use the terminal with one hand. I adjusted tap targets for common actions and differentiated new items from orders already sent to the kitchen."],
  ["老板通", "Store management", "店长打开手机，先看今天的营业额、客单价和异常提醒。需要查原因时，再按门店和日期筛选，对照不同周期的经营数据。", "Managers see revenue, average order value and alerts at a glance. Store and date filters support comparisons across locations and reporting periods."],
  ["餐厅小程序", "Restaurant mini app", "顾客从菜单选菜，在购物车核对规格和数量，结账时查看可用优惠券。我统一了菜单、购物车和订单页里的菜品信息与金额展示。", "Guests review options and quantities in the cart and apply coupons at checkout. Item details and pricing stay consistent across menus, carts and orders."],
];

export function CompanyWork({ en, preview = false }: { en: boolean; preview?: boolean }) {
  const i = en ? 1 : 0;
  const work = en ? "/en/work" : "/zh/work";
  return (
    <section className="company-work" id="company-work">
      <div className="eyebrow">{preview ? "02 / " : ""}CLIENT WORK</div>
      <h2>{en ? "Product work" : "商业项目"}</h2>
      {preview ? (
        <>
        <Link className="consumer-feature" href={work + "#oripa"}>
          <strong>{en ? "Consumer products · Oripa, Unravel & Yoyo Market" : "海外 C 端 · Oripa、Unravel 与 Yoyo Market"} <ArrowUpRight /></strong>
        </Link>
        <Link className="consumer-feature" href={work + "#pearl"}>
          <strong>{en ? "Pearl · Network dashboard and GPU calculator" : "Pearl · 网络数据看板与显卡收益计算器"} <ArrowUpRight /></strong>
        </Link>
        <div className="company-covers">
          <Link href={work + "#jd"}>
            <Image src="/client-work/jd-15.jpg" width={1920} height={1080} alt="" />
            <strong>{en ? "JD · Enterprise procurement" : "京东 · 政企采购"} <ArrowUpRight /></strong>
          </Link>
          <Link href={work + "#hualala"}>
            <div className="restaurant-type" aria-hidden="true">
              <span>HUALALA / SaaS</span><b>{en ? "Table 08" : "08 号桌"}</b>
              <span>{en ? "Order　/　Serve　/　Pay" : "开台　/　点餐　/　结账"}</span>
            </div>
            <strong>{en ? "Hualala · Restaurant tools" : "哗啦啦 · 餐饮 SaaS"} <ArrowUpRight /></strong>
          </Link>
        </div>
        </>
      ) : (
        <>
          <h3 id="jd">{en ? "JD · Enterprise procurement" : "京东 · 政企采购"}</h3>
          <div className="procurement-cases">
            <div>
              <strong>{en ? "Business purchasing" : "京东企业购"}</strong>
              <p>{en ? "I organized purchase orders by role. Buyers check products and quantities, approvers compare totals with budgets, and finance reconciles payments." : "同一张采购单，采购员先核对商品和数量，审批人要看申请金额是否超出预算，财务则要逐笔对账。我根据角色调整了页面上的信息顺序和可用操作。"}</p>
            </div>
            <div>
              <strong>{en ? "AIKIT for industrial sourcing" : "慧眼 AIKIT"}</strong>
              <p>{en ? "I designed screens for reading engineering drawings, matching SKUs and comparing prices, with shared components for dashboards and back-office tools." : "工业品选型要核对图纸、规格和价格。我设计了工程图纸识别、SKU 匹配与价格分析界面，并为工具首页、后台和数据大屏整理了通用组件。"}</p>
            </div>
          </div>
          {galleries.map(({ id, start, title, summary, pages }) => (
            <details key={id} id={id}>
              <summary>
                <Image src={`/client-work/jd-${id === "huiyan" ? 15 : start}.jpg`} alt="" width={1920} height={1080} />
                <span><strong>{title[i]}</strong><small>{pages.length} {en ? "slides" : "页设计稿"}</small></span>
              </summary>
              <p>{summary[i]}</p>
              <div className="case-sheets">
                {pages.map((caption, index) => {
                  const src = `/client-work/jd-${start + index}.jpg`;
                  return <a key={src} href={src} target="_blank" rel="noopener">
                    <Image src={src} alt={caption[i]} width={1920} height={1080} />
                    <span>{index + 1} / {pages.length}　{caption[i]} ↗</span>
                  </a>;
                })}
              </div>
            </details>
          ))}
          <h3 id="hualala">{en ? "Hualala · Restaurant tools" : "哗啦啦 · 餐饮 SaaS"}</h3>
          <div className="restaurant-cases">
            {restaurant.map(item => <div key={item[0]}><strong>{item[i]}</strong><p>{item[i + 2]}</p></div>)}
          </div>
        </>
      )}
    </section>
  );
}
