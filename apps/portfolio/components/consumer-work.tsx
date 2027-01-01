import Image from "next/image";
import "./consumer-work.css";

export function ConsumerWork({ en }: { en: boolean }) {
  const t = (zh: string, english: string) => (en ? english : zh);
  const projects = [
    {
      id: "oripa",
      name: "Oripa",
      type: "WEB / DIGITAL COLLECTIBLES",
      note: t(
        "首页、卡池列表、公开详情和海报来自英文站。其余为本地原型，不同卡池的数量、余额和结果为独立示例。",
        "Home, directory, public details and posters are from the English site. Other screens are local prototypes with separate sample pools and balances.",
      ),
      groups: [
        {
          title: t("挑选卡池", "Choose a pool"),
          text: t(
            "先比较单包价格和余量，再看卡单与概率。卡池详情把开包数量和总价放在同一个操作区。",
            "Compare price and stock, then inspect the cards and odds. The quantity and total stay together.",
          ),
          images: ["oripa", "pools", "o-real"],
          labels: en
            ? ["Home", "Directory", "Pool details"]
            : ["英文首页", "卡池列表", "公开详情"],
        },
        {
          title: t("连接钱包与补款", "Connect and fund"),
          text: t(
            "原型中十包需要 250 USDC，钱包只有 240。页面提示余额不足，补款后保留十包的选择。",
            "In the prototype ten packs cost 250 USDC. A balance of 240 triggers a deposit prompt without losing the selected quantity.",
          ),
          images: ["o-connect", "o-low", "o-topup"],
          labels: en
            ? ["Connect wallet", "Low balance", "Deposit feedback"]
            : ["连接钱包", "余额不足", "补款反馈"],
        },
        {
          title: t("开包与记录", "Reveal and review"),
          text: t(
            "单包突出卡面，十连把结果排在一起。离开动画后，从历史记录里按次查询。",
            "A single reveal spotlights one card. A grid summarizes ten packs. History preserves a record after the animation ends.",
          ),
          images: ["reveal", "o-ten", "o-rips"],
          labels: en
            ? ["Single demo", "Ten-pack demo", "Opening history"]
            : ["单包试开", "十连试开", "开包记录"],
        },
        {
          title: t("分享卡池", "Share a pool"),
          text: t(
            "原型里可以直接复制卡池链接。英文站还提供分享海报，生成较慢时提示用户先复制链接。",
            "The prototype copies a link directly. On the live site, a fallback offers the link while the poster renders.",
          ),
          images: ["o-detail", "o-link", "o-wait"],
          labels: en
            ? ["Share entry", "Link copied", "Poster pending"]
            : ["分享入口", "复制反馈", "海报生成中"],
        },
        {
          title: t("海报与社区", "Posters and community"),
          text: t(
            "同一卡池可以切换霓虹和票根两种海报。排行榜是另一个浏览入口，方便查看其他玩家的开包表现。",
            "The same pool offers neon and ticket designs. A separate leaderboard lets visitors explore other players’ results.",
          ),
          images: ["o-neon", "o-ticket", "o-leaderboard"],
          labels: en
            ? ["Neon", "Ticket", "Leaderboard"]
            : ["霓虹海报", "票根海报", "排行榜"],
        },
        {
          id: "oripa-vault",
          title: t("从卡库申请寄送", "Ship from the vault"),
          text: t(
            "先筛选要寄出的实体卡，再核对收件地址。选卡和填写资料分开，方便返回修改。",
            "Select physical cards in the vault, then check the destination. Separate steps allow edits before shipping.",
          ),
          images: ["vault", "o-ship", "o-address"],
          labels: en
            ? ["Vault", "Select cards", "Address"]
            : ["个人卡库", "选择寄送卡片", "收件信息"],
        },
        {
          title: t("寄出之后", "After dispatch"),
          text: t(
            "寄送记录和资金记录分开查询。质押页单独展示持有量和领取状态。",
            "Shipment tracking and balance history have separate views. The staking page shows holdings and claim status.",
          ),
          images: ["o-ships", "o-money", "o-stake"],
          labels: en
            ? ["Shipments", "Balance history", "Staking"]
            : ["物流记录", "充提记录", "质押页"],
        },
      ],
    },
    {
      id: "unravel",
      name: "Unravel",
      type: "H5 / CARD COLLECTING",
      note: t(
        "本地移动端设计原型与组件测试截图。体验抽、十连分享和访客回流为不同场景，均使用演示数据。",
        "Mobile prototypes and component tests. Trial, sharing and referral screens use separate demo scenarios.",
      ),
      groups: [
        {
          title: t("先试抽，想留卡时再注册", "Try a draw before signing up"),
          text: t(
            "访客先看体验规则和保留期限。抽到卡后，选择存入卡库才需要登录，首次登录自动注册。",
            "Guests see the trial terms and hold period first. Saving a card prompts sign-in and creates an account on first use.",
          ),
          images: ["u-list", "u-trial", "u-hit", "u-login"],
          labels: en
            ? ["Browse", "Trial terms", "Trial result", "Sign in / register"]
            : ["卡池首页", "体验规则", "试抽结果", "登录与注册"],
        },
        {
          title: t("首储后，卡片在哪里？", "Where is the card after top-up?"),
          text: t(
            "卡库先显示保留倒计时。选择储值金额，完成后核对到账点数，再回到卡库查看同一张卡的解锁状态。",
            "A timer marks the held card. Choose a top-up, check the credited points and return to the same card to verify its status.",
          ),
          images: ["u-saved", "u-topup", "u-paid", "u-vault"],
          labels: en
            ? ["On hold", "Top up", "Points credited", "Unlocked"]
            : ["限时保留", "选择储值金额", "点数到账", "卡片解锁"],
        },
        {
          title: t("日常抽卡与战绩分享", "Daily play and sharing"),
          text: t(
            "每日抽取页面显示资格与次数。十连结果页则把十张卡列全，分享时只突出其中一张，支持存图和复制链接。",
            "The daily draw shows eligibility. A ten-draw summary lists every card, while the share sheet highlights one for saving or linking.",
          ),
          images: ["u-daily", "result", "share", "landscape"],
          labels: en
            ? ["Daily draw", "Ten draws", "Save image", "Link preview"]
            : ["每日抽取", "十连结果", "保存竖图", "链接预览"],
        },
        {
          id: "unravel-return",
          title: t("朋友打开链接后", "Following a shared link"),
          text: t(
            "访客可试抽，已注册用户按资格进入。售罄时可浏览其他卡池，分享信息缺失时回到普通卡池页。",
            "Guests can try a draw. Registered players see eligible actions. Sold-out pools lead back to browsing. Missing share details fall back to the regular pool page.",
          ),
          images: [
            "landing-guest-h5",
            "landing-registered-h5",
            "landing-sold-out-h5",
            "u-invalid",
          ],
          labels: en
            ? ["Guest", "Registered", "Sold out", "Pool fallback"]
            : ["访客试抽", "已注册", "卡池售罄", "普通卡池页"],
        },
      ],
    },
    {
      id: "prediction",
      name: "Yoyo Market",
      type: t("预测市场 / 概念设计", "PREDICTION / DESIGN STUDY"),
      note: t(
        "英文移动端概念稿。账号、发射事件和体验积分均为虚构示例，不涉及真实支付。",
        "Mobile concept screens with a fictional account, launch event and practice credits. No real payment.",
      ),
      groups: [
        {
          title: t("登录与注册", "Account access"),
          text: t(
            "老用户可用邮箱验证码登录。新用户填写昵称和邮箱，验证后进入账户。",
            "Returning users sign in by email. New users choose a name and verify their address.",
          ),
          images: ["prediction-7", "prediction-8", "prediction-9"],
          labels: en
            ? ["Sign in", "Create account", "Verify email"]
            : ["邮箱登录", "创建账户", "邮箱验证"],
        },
        {
          title: t("充值体验积分", "Add practice credits"),
          text: t(
            "首次进入钱包时余额为零。确认前并列显示充值前后的余额，到账后保留编号和记录入口。",
            "An empty wallet leads to a balance preview. A receipt confirms the new balance and links to activity.",
          ),
          images: ["prediction-10", "prediction-11", "prediction-12"],
          labels: en
            ? ["Empty wallet", "Review top-up", "Receipt"]
            : ["钱包空状态", "确认充值", "到账回执"],
        },
        {
          title: t("预测 Lyra 能否如期发射", "Will Lyra launch in time?"),
          text: t(
            "5 月 31 日 18:00 UTC 停止参与，6 月 1 日零点才到判定时限。确认时再次核对方向和使用的 10 积分。",
            "Entries close May 31 at 18:00 UTC, six hours before the launch cutoff. Review the pick and ten credits before submitting.",
          ),
          images: ["prediction-1", "prediction-2", "prediction-3"],
          labels: en
            ? ["Discover", "Criteria", "Review pick"]
            : ["发现事件", "判定规则", "核对选择"],
        },
        {
          id: "prediction-result",
          title: t("提交、等待与公布", "Follow the outcome"),
          text: t(
            "提交后余额为 90。截止后可查规则，公布后用同一编号核对原选择、实际发射时间和结果来源。",
            "The balance is now 90. One reference connects the waiting state with the original pick, liftoff time and final source.",
          ),
          images: ["prediction-4", "prediction-5", "prediction-6"],
          labels: en
            ? ["Recorded", "Pending", "Resolved"]
            : ["提交成功", "等待公布", "结果核对"],
        },
      ],
    },
  ];
  return (
    <div className="consumer-work">
      <nav aria-label={t("海外项目", "Consumer projects")}>
        {projects.map((p) => (
          <a key={p.id} href={"#" + p.id}>
            {p.name} ↓
          </a>
        ))}
      </nav>
      {projects.map((p, index) => (
        <section key={p.id} id={p.id} className="consumer-study">
          <div className="consumer-meta">
            <span>
              MOKA　/　0{index + 1}　·　{p.type}
            </span>
            {index === 0 && (
              <a
                href="https://oripa.xyz/"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("访问英文站", "Live site")} ↗
              </a>
            )}
          </div>
          <h2>{p.name}</h2>
          <p className="consumer-note">{p.note}</p>
          {p.groups.map((g, i) => (
            <div className="flow-group" key={g.title} id={g.id}>
              <div className="flow-head">
                <h3>
                  <small>0{i + 1}</small>
                  {g.title}
                </h3>
                <p>{g.text}</p>
              </div>
              <div className="consumer-images">
                {g.images.map((img, n) => (
                  <a
                    key={img}
                    href={"/consumer/" + img + ".png"}
                    target="_blank"
                    rel="noopener"
                  >
                    <Image
                      src={"/consumer/" + img + ".png"}
                      alt={g.labels[n]}
                      width={index ? 390 : 1440}
                      height={index ? 844 : 920}
                      unoptimized
                    />
                    <span>{g.labels[n]} ↗</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
