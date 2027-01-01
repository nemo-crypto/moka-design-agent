import Image from "next/image";
import "./consumer-work.css";

export function ConsumerWork({en}: {en: boolean}) {
  const t = (zh: string, english: string) => en ? english : zh;
  const stories = [
    {
      id: "oripa", name: "Oripa", type: "WEB3　/　ENGLISH WEB",
      title: t("开包动画结束后，去哪里看结果？","Where does the result go after the reveal?"),
      lead: t("用户在卡池里比较的是价格和卡片，开包后想核对的是这一次的结果。我把这两个任务分开，回执对应一次开包，卡库则用来找一张卡。","People compare packs before opening, then want to verify a specific result. The receipt answers what happened in one opening. The vault helps them find a card later."),
      images: ["oripa", "pools"],
      captions: [t("英文首页","English home"), t("卡池列表","Pool directory")],
      steps: [
        [t("比较卡池","Compare pools"), t("先看单包价格和剩余数量，再进详情核对卡单与概率。售罄卡池和可选卡池分开展示。","Compare price and stock, then review the card list and odds. Sold-out pools are separate from available ones.")],
        [t("确认与揭晓","Confirm and reveal"), t("选择单包或多包，核对数量与 USDC 总额。完成确认后进入揭晓环节，查看每包的结果。","Select one or multiple packs, check the count and USDC total, then review each result after confirmation.")],
        [t("回查与管理","Verify and manage"), t("通过交易回执核对开包记录。要找某张卡时，在卡库筛选并打开详情，查看相关配送申请。","Look up the opening by its receipt. Filter the vault to find a card, inspect its details and review delivery requests.")],
      ],
      note: t("英文站公开页面截图 · 流程按前端实现整理","Public English site · Flow based on the front-end implementation"),
    },
    {
      id:"unravel", name:"Unravel", type:"WEB / H5　·　繁 / 简 / EN / JA / KO",
      title:t("同一条分享链接，三种下一步","One shared link, three next steps"),
      lead:t("朋友发来一张抽卡战绩，接收者点开时可能还没有账号，也可能卡池已售罄。页面保留原来的战绩和卡池信息，再根据资格与库存决定下一步。","A friend shares a draw result. The visitor might be new, returning, or too late for that pool. The result stays visible while eligibility and availability determine the next action."),
      images:["landing-guest-h5","landing-registered-h5","landing-sold-out-h5"],
      captions:[t("访客","Guest"),t("已注册","Registered"),t("已售罄","Sold out")],
      steps:[
        [t("生成分享卡","Share a result"),t("结果页支持保存战绩图、复制链接。移动端用底部面板，生成中防止重复点击，完成后给出反馈。","Save the result image or copy a link. A mobile sheet disables repeat taps during generation and confirms completion.")],
        [t("识别访客资格","Check eligibility"),t("访客可看到体验入口，已注册用户按实际资格进入卡池。两种情况都保留原战绩，方便确认朋友分享的是哪一池。","Guests see a trial entry. Returning visitors get the action allowed by their account. Both retain the original pool context.")],
        [t("售罄后继续浏览","Recover from sellout"),t("卡池结束后停用原抽取按钮，说明卡池已结束，并提供仍可浏览的其他卡池入口。","Disable the unavailable action, explain that the pool has ended and offer a route back to current pools.")],
      ],
      note:t("移动端组件场景图 · 昵称、余额与库存均为演示数据","Mobile component previews · Sample account, balance and inventory"),
    },
    {
      id:"prediction", name:"Yoyo Market", type:"PREDICTION MARKET",
      title:t("停止参与后，结果什么时候公布？","When does a closed market resolve?"),
      lead:t("预测市场里，停止接受新参与和正式公布结果可能并不同时发生。这个流程示意把两者拆开，说明用户在不同阶段需要看到的信息。","Closing a market and announcing its outcome can happen at different times. This design study separates the two and maps what people need at each stage."),
      images:[], captions:[],
      steps:[
        [t("读懂事件","Understand"),t("在详情页先看事件定义、截止时间与判定依据。跨时区展示时，时间旁标明时区。","Show the event, closing time, time zone and resolution criteria before a decision.")],
        [t("核对选择","Review"),t("确认前把事件和所选方向放在一起。若确认时已截止，则提示当前状态并返回详情。","Keep the event and selected outcome together. If the market closes during review, explain the change and return to details.")],
        [t("跟踪结果","Follow up"),t("记录页区分进行中、已截止待公布、已公布。待公布时保留判定依据，公布后可回看自己的选择。","Separate open, closed and resolved records. Keep the criteria accessible while waiting and compare the result with the original choice.")],
      ],
      note:t("交互流程示意 · 非线上界面截图","Interaction proposal · Illustrative flow, not live product screens"),
    }
  ];
  return <div className="consumer-work">
    {stories.map((s,index)=><section className="consumer-study" id={s.id} key={s.id}>
      <div className="consumer-meta"><span>MOKA　/　0{index+1}　·　{s.type}</span>
        {index===0 && <a href="https://oripa.xyz/" target="_blank" rel="noopener noreferrer">{t("访问英文站","Live site")} ↗</a>}
      </div>
      <h2>{s.name}</h2>
      <h3>{s.title}</h3>
      <p>{s.lead}</p>
      {s.images.length ? <div className="consumer-images">{s.images.map((img,n)=>
        <a key={img} href={`/consumer/${img}.png`} target="_blank" rel="noopener">
          <Image src={`/consumer/${img}.png`} alt={s.captions[n]} width={index ? 390:1440} height={index ? 844:920} unoptimized/>
          <span>{s.captions[n]} ↗</span>
        </a>)}</div> : <div className="consumer-map">
        {[t("进行中","Open"),t("已截止 · 待公布","Closed · Pending"),t("结果已公布","Resolved")].map((state,n)=>
        <div key={state}><small>0{n+1}</small><strong>{state}</strong><span>{[t("查看规则","Read rules"),t("查看判定依据","Check criteria"),t("对照我的选择","Compare my choice")][n]}</span></div>)}
      </div>}
      <div className="consumer-steps">{s.steps.map(([title,body],n)=><div key={title}><strong>0{n+1}　{title}</strong><p>{body}</p></div>)}</div>
      <p className="consumer-note">{s.note}</p>
    </section>)}
  </div>;
}
