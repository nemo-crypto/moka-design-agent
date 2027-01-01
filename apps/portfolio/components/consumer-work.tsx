import Image from "next/image";
import "./consumer-work.css";

export function ConsumerWork({en}: {en: boolean}) {
  const t = (zh: string, english: string) => en ? english : zh;
  const stories = [
    {
      id: "oripa", name: "Oripa", type: "WEB3　/　ENGLISH WEB",
      title:t("选卡池时，先看什么？","Choosing a pool"),
      lead:t("英文首页先让用户看懂开包方式。进入卡池列表后，价格、余量和代表卡片放在一起，方便比较。","The home page introduces the pack format. The directory puts price, availability and featured cards side by side."),
      images:["oripa","pools"], captions:[t("英文首页","English home"),t("卡池列表","Pool directory")],
      steps:[
        [t("了解玩法","Explore"),t("从首页进入卡池，先看能开出哪些实体卡。","Start on the home page and browse the physical cards on offer.")],
        [t("比较卡池","Compare"),t("单包价格和剩余数量直接显示在列表里，售罄卡池单独列出。","Compare the unit price and remaining packs. Sold-out pools are listed separately.")],
        [t("核对明细","Inspect"),t("进入详情查看卡单和概率，再决定是否开包。","Check the card list and odds in the pool details before choosing a pack.")],
      ],
      note:t("Oripa 英文站 · 公开页面截图","Oripa · Public English site"),
    },
    {
      id:"oripa-vault", name:"Oripa", type:"REVEAL / VAULT",
      title:t("开包之后，去哪里找卡？","Finding a card after the reveal"),
      lead:t("回执和卡库解决两个不同的问题。查这一次开出了什么，看回执。找之前收藏的某张卡，直接进卡库。","A receipt records one opening. The vault collects cards across openings, so people can find a card without remembering the transaction."),
      images:["reveal","vault"], captions:[t("演示开包结果","Demo reveal"),t("个人卡库","Card vault")],
      steps:[
        [t("确认数量","Confirm"),t("单包和十连共用一个操作区。切换数量时，按钮同步显示 USDC 总额。","The action shows the total in USDC as the selection changes between one and ten packs.")],
        [t("查看结果","Reveal"),t("可以先免费试开。翻牌后保留卡片和本次结果，旁边仍能查看卡池信息。","A free demo previews the reveal. The card and result stay visible beside the pool details.")],
        [t("管理收藏","Manage"),t("在卡库按状态筛选，打开单卡详情，查看配送申请。","Filter the vault by status, inspect a card and review delivery requests.")],
      ],
      note:t("本地设计原型截图 · 演示数据，未进行真实交易","Local design prototype · Sample data, no live transaction"),
    },
    {
      id:"unravel", name:"Unravel", type:"MOBILE / SHARING",
      title:t("十连抽到一张好卡，怎么分享？","Sharing one highlight from ten draws"),
      lead:t("第八抽出了 B 级卡。结果页保留十张卡的去向，分享图只突出这张卡，朋友点开链接还能找到原来的卡池。","Draw eight reveals a B-tier card. The results screen accounts for all ten cards, while the share preview focuses on the highlight and links back to its pool."),
      images:["result","share","landscape"], captions:[t("十连结果","Results"),t("竖版分享","Portrait"),t("链接预览","Link preview")],
      steps:[
        [t("核对结果","Review"),t("十张卡按抽取顺序排列，标出已熔炼的九张和返还点数。","Keep all ten cards in order and show the points returned for the nine recycled cards.")],
        [t("保存图片","Save"),t("点击分享后从底部展开预览，可以直接发送，也可以保存竖图。","Open the bottom sheet to send the portrait card or save it to the phone.")],
        [t("复制链接","Copy link"),t("横滑查看链接预览。横图里保留卡名和抽次，适合聊天窗口。","Swipe to inspect the horizontal preview, with the card name and draw number visible in chat.")],
      ],
      note:t("Unravel 移动端设计原型 · 同一次十连的三个界面","Unravel mobile prototype · Three views of the same draw"),
    },
    {
      id:"unravel-return", name:"Unravel", type:"MOBILE / RETURN",
      title:t("同一条分享链接，三种下一步","One shared link, three next steps"),
      lead:t("链接发出去以后，打开它的人可能还没有账号，也可能来晚了一步。页面保留朋友的战绩，再根据账号资格和库存调整入口。","Visitors might be new, returning, or too late for that pool. The shared result stays visible as the available actions change."),
      images:["landing-guest-h5","landing-registered-h5","landing-sold-out-h5"],
      captions:[t("访客","Guest"),t("已注册","Registered"),t("已售罄","Sold out")],
      steps:[
        [t("首次访问","Guest visit"),t("访客先看到朋友抽中的卡片和原卡池，再选择是否试抽。","Show the shared card and pool before offering a trial draw.")],
        [t("识别访客资格","Check eligibility"),t("访客可看到体验入口，已注册用户按实际资格进入卡池。两种情况都保留原战绩，方便确认朋友分享的是哪一池。","Guests see a trial entry. Returning visitors get the action allowed by their account. Both retain the original pool context.")],
        [t("售罄后继续浏览","Recover from sellout"),t("卡池结束后停用原抽取按钮，说明卡池已结束，并提供仍可浏览的其他卡池入口。","Disable the unavailable action, explain that the pool has ended and offer a route back to current pools.")],
      ],
      note:t("移动端组件场景图 · 昵称、余额与库存均为演示数据","Mobile component previews · Sample account, balance and inventory"),
    },
    {
      id:"prediction", name:"Yoyo Market", type:"PREDICTION MARKET",
      title:t("一场发射，两个截止时间","One launch, two deadlines"),
      lead:t("以虚构的 Lyra 发射任务为例。5 月 31 日 18:00 停止提交，6 月 1 日零点才到事件判定时限。两个时间都用 UTC 显示。","In this fictional mission, entries close at 18:00 UTC on May 31. Lyra has until midnight to lift off. The interface distinguishes the two deadlines."),
      images:["prediction-1","prediction-2","prediction-3"], captions:[t("发现事件","Explore"),t("查看规则","Details"),t("确认选择","Review")],
      steps:[
        [t("发现事件","Discover"),t("列表先展示问题和参与者的选择分布。进入详情可看近七天的变化。","Scan the question and response split, then open the event to see the seven-day trend.")],
        [t("读懂规则","Check criteria"),t("以任务日志记录的实际升空为准。启动倒计时或取消发射都不算。","Only liftoff in the mission log counts. A countdown or a scrub does not qualify.")],
        [t("最后核对","Review"),t("提交前可修改选择。若此时已截止，停止提交并返回事件详情。","The pick is editable until submission. If entries close during review, block submission and return to details.")],
      ],
      note:t("概念设计 · 虚构事件与示例数据，非线上截图","Design study · Fictional event and sample data, not live screens"),
    },
    {
      id:"prediction-result", name:"Yoyo Market", type:"PREDICTION / RESULT",
      title:t("已经截止，为什么还没有结果？","Closed, but still waiting"),
      lead:t("用户在 16:42 选了 Yes。18:00 后不再接受新选择，此时发射还没发生。用同一个记录编号连接提交、等待和公布三个状态。","A visitor picks Yes at 16:42. Entries close at 18:00, before liftoff. The same reference follows the pick from submission to the final result."),
      images:["prediction-4","prediction-5","prediction-6"], captions:[t("提交成功","Recorded"),t("等待公布","Pending"),t("结果核对","Resolved")],
      steps:[
        [t("保留凭据","Record"),t("提交后给出编号 LY-1048、提交时间和所选方向，用户可从 My picks 回查。","The receipt shows LY-1048, the time and the pick. My picks keeps it accessible.")],
        [t("解释等待","Pending"),t("截止后隐藏提交入口，保留判定时限和规则，避免把等待误解为失败。","Remove submission controls after closing. Keep the cutoff and rules visible while the result is pending.")],
        [t("核对结果","Resolve"),t("示例日志显示 21:14 升空。将最终结果与原选择并排核对，保留来源入口。","The sample log records liftoff at 21:14. Compare the outcome with the pick and inspect its source.")],
      ],
      note:t("概念设计 · 虚构事件与示例数据，非线上截图","Design study · Fictional event and sample data, not live screens"),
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
      <div className="consumer-images">{s.images.map((img,n)=>
        <a key={img} href={`/consumer/${img}.png`} target="_blank" rel="noopener">
          <Image src={`/consumer/${img}.png`} alt={s.captions[n]} width={s.images.length===3 ? 390:1440} height={s.images.length===3 ? 844:920} unoptimized/>
          <span>{s.captions[n]} ↗</span>
        </a>)}</div>
      <div className="consumer-steps">{s.steps.map(([title,body],n)=><div key={title}><strong>0{n+1}　{title}</strong><p>{body}</p></div>)}</div>
      <p className="consumer-note">{s.note}</p>
    </section>)}
  </div>;
}
