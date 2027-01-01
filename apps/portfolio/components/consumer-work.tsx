import Image from "next/image";
import "./consumer-work.css";

export function ConsumerWork({ en }: { en: boolean }) {
  const t = (zh: string, english: string) => (en ? english : zh);
  const projects: {
    id: string;
    name: string;
    type: string;
    site?: string;
    note: string;
    groups: {
      id?: string;
      mobile?: boolean;
      title: string;
      text: string;
      images: string[];
      labels: string[];
    }[];
  }[] = [
    {
      id: "oripa",
      site: "https://oripa.xyz/",
      name: "Oripa",
      type: "WEB / DIGITAL COLLECTIBLES",
      note: t(
        "首页、卡池列表、公开详情、钱包弹窗和海报来自英文站。钱包请求由测试环境模拟。其余为本地原型，不同卡池的数量、余额和结果为独立示例。",
        "Home, directory, public details, wallet dialogs and posters are from the English site. Wallet requests are simulated. Other screens are local prototypes with separate sample pools and balances.",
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
          id: "oripa-wallet",
          title: t("PC · 连接钱包", "Desktop · Connect a wallet"),
          text: t(
            "点击右上角的 Connect，选择 Browser Wallet。页面提示用户去浏览器扩展确认，并说明这一步不会转出 USDC。",
            "Choose Connect, then Browser Wallet. The dialog directs you to the extension for approval and explains that no USDC will move.",
          ),
          images: ["o-wallet-pc-choose", "o-wallet-pc-pending"],
          labels: en
            ? ["Choose Browser Wallet", "Awaiting extension approval"]
            : ["选择浏览器钱包", "等待扩展确认"],
        },
        {
          id: "oripa-wallet-h5",
          mobile: true,
          title: t("H5 · 在手机上连接钱包", "Mobile · Connect a wallet"),
          text: t(
            "手机上从底部弹出钱包选项。发出请求后，确认提示出现在弹窗顶部。如果在钱包里取消，可以直接重新选择钱包。",
            "Wallet options open in a bottom sheet. The approval prompt appears at the top. If you cancel in the wallet, you can pick a wallet again without leaving the page.",
          ),
          images: [
            "o-wallet-h5-start",
            "o-wallet-h5-choose",
            "o-wallet-h5-pending",
            "o-wallet-h5-reject",
          ],
          labels: en
            ? [
                "Connect on the homepage",
                "Choose a wallet",
                "Awaiting approval",
                "Cancelled request and retry",
              ]
            : ["首页连接入口", "选择钱包", "等待钱包确认", "取消后重新选择"],
        },
        {
          title: t("余额不足与补款", "Low balance and deposit"),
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
          title: t("售罄后还能查什么？", "After sellout"),
          text: t(
            "卡池售罄后停止开包。等结果公布，原详情页仍然可用，用户可以对照公布的数据自行核验。",
            "Opening stops at sellout. The pool page stays available after the reveal so visitors can verify the published data.",
          ),
          images: ["o-sold", "o-proof", "o-verify"],
          labels: en
            ? ["Sold out", "Revealed", "Verification"]
            : ["卡池售罄", "结果公布", "核验信息"],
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
          title: t("在卡库里找一张卡", "Filter the vault"),
          text: t(
            "卡库默认按锁定价值排列。切到 Hits 只看命中的卡，切到 Shipping 可以直接查找寄送中的卡。",
            "The vault is ordered by locked value. Hits narrows the list to winning cards, while Shipping isolates cards in transit.",
          ),
          images: ["o-all", "o-hit", "o-in-transit"],
          labels: en
            ? ["All cards", "Hits", "In transit"]
            : ["全部收藏", "命中筛选", "寄送中"],
        },
        {
          title: t("把卡片换回余额", "Convert a card to balance"),
          text: t(
            "选择熔炼后，原卡片上显示确认金额和取消入口。确认后卡片移出列表，余额变化可以在熔炼记录中核对。",
            "The selected card shows the amount and a cancel option. After confirmation it leaves the vault, and the credit appears in the melt history.",
          ),
          images: ["o-confirm", "o-done", "o-history"],
          labels: en
            ? ["Confirm value", "Balance update", "Melt history"]
            : ["金额确认", "余额反馈", "熔炼记录"],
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
          title: t("地址有误时，先保留选好的卡", "Keep the selection"),
          text: t(
            "不支持配送的地区会显示限制。地址格式调整后，先让用户核对改动，再进入配送方式选择。",
            "Unsupported destinations show a warning. A corrected street address is shown for review before delivery options.",
          ),
          images: ["o-restrict", "o-check", "o-method"],
          labels: en
            ? ["Unavailable region", "Address check", "Delivery options"]
            : ["配送范围", "地址校对", "配送选项"],
        },
        {
          title: t("确认运费，再提交寄送", "Check the delivery fee"),
          text: t(
            "切换到加急配送后，确认页列出收件信息、运费和扣款后的余额。提交后可用寄送编号查询进度。",
            "Switching to priority delivery changes the fee. Review the address and remaining balance, then keep the shipment reference.",
          ),
          images: ["o-fast", "o-review", "o-receipt"],
          labels: en
            ? ["Priority delivery", "Review fee", "Shipment receipt"]
            : ["加急配送", "核对运费", "申请回执"],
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
        "本地移动端设计原型与组件测试截图。试抽、直播预售、竞拍与分享使用不同场景的演示数据。",
        "Mobile prototypes and component tests. Trial, presale, auction and sharing screens use separate demo scenarios.",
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
          title: t("同一张卡，解锁前后", "Before and after unlocking"),
          text: t(
            "保留期内先提示解锁条件。解锁后可以熔炼或寄出，申请寄送后，卡库里仍然能看到这张卡的状态。",
            "Held cards show the unlock requirement. Once unlocked, a card can be recycled or shipped. The vault keeps the request visible.",
          ),
          images: ["u-held", "u-detail", "u-request", "u-both"],
          labels: en
            ? ["On hold", "Card actions", "Shipment requested", "Vault status"]
            : ["待解锁", "单卡操作", "出货申请", "卡库状态"],
        },
        {
          title: t("今天抽过了，明天几点再来？", "When is the next draw?"),
          text: t(
            "本次抽取消耗 200 点，余额从 3,000 变成 2,800。当天次数用完后，按钮显示下次开放时间，次日中午恢复。",
            "One draw uses 200 points, leaving 2,800. The button shows the next opening time until eligibility resets at noon.",
          ),
          images: ["u-daily", "u-win", "u-limit", "u-next"],
          labels: en
            ? ["Daily draw", "Result", "Daily limit", "Next-day reminder"]
            : ["每日入口", "抽取结果", "今日已抽", "次日提醒"],
        },
        {
          title: t("直播预售，买单包还是整盒？", "Reserve a pack or box"),
          text: t(
            "开播前可比较单包和整盒的点数、限量和余量。选择单包后，拼盒进度中会标出自己的位置。",
            "Compare pack and box prices and remaining stock before the stream. Reserving one pack marks your place in the shared box.",
          ),
          images: ["u-presale", "u-box", "u-pack", "u-locked"],
          labels: en
            ? ["Countdown", "Box price", "Available packs", "Reservation"]
            : ["开播倒计时", "整盒价格", "单包余量", "拼盒进度"],
        },
        {
          title: t(
            "直播竞拍，出价后还能看见什么？",
            "Bidding during a live stream",
          ),
          text: t(
            "出价面板只覆盖下半屏，当前拍品和倒计时仍然可见。落槌后，结算面板列出得标件数和总点数。",
            "The bid sheet leaves the lot and timer visible. After the countdown the session summary lists items won and the total points spent.",
          ),
          images: ["u-open", "u-bid", "u-countdown", "u-summary"],
          labels: en
            ? ["Opening", "Bid sheet", "Final seconds", "Summary"]
            : ["开拍", "出价面板", "落槌倒计时", "本场结算"],
        },
        {
          title: t("分享十连战绩", "Share a highlight"),
          text: t(
            "结果页列出十张卡。分享时可以保存竖图，也可以预览横版卡片，复制后会显示确认提示。",
            "The summary accounts for all ten cards. Save a portrait image or preview the wide card before copying the link.",
          ),
          images: ["result", "share", "landscape", "u-copied"],
          labels: en
            ? ["Ten draws", "Save image", "Link preview", "Copy feedback"]
            : ["十连结果", "保存竖图", "链接预览", "复制反馈"],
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
        "英文移动端概念稿。账号、事件和体验积分均为虚构示例，不涉及真实支付。",
        "Mobile concept screens with a fictional account, events and practice credits. No real payment.",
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
          title: t("找到想追踪的事件", "Find an event"),
          text: t(
            "从科学分类或热门搜索找到 Lyra。先收藏，稍后再决定是否参与。收藏本身不扣积分。",
            "Find Lyra by topic or trending search. Saving it to the watchlist keeps it handy without spending any credits.",
          ),
          images: ["prediction-19", "prediction-20", "prediction-21"],
          labels: en
            ? ["Topics", "Search results", "Watchlist"]
            : ["话题与搜索", "搜索结果", "关注列表"],
        },
        {
          title: t("截止前半小时提醒我", "Set a reminder"),
          text: t(
            "用户选择提前半小时提醒。通知里写明 18:00 UTC 截止，点开后回到同一场发射任务，仍能核对判定规则。",
            "A reminder arrives at 17:30 UTC for an 18:00 close. Opening it returns to the same mission with the resolution criteria in view.",
          ),
          images: ["prediction-22", "prediction-23", "prediction-24"],
          labels: en
            ? ["Reminder settings", "Notifications", "Event update"]
            : ["提醒设置", "通知中心", "回到事件"],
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
        {
          title: t("确认时刚好截止，积分扣了吗？", "Closed during review"),
          text: t(
            "另一场赛事在确认时截止。页面明确告知选择未提交、积分未扣除。回到详情，余额仍为 90。",
            "A second event closes during review. The screen confirms that no entry was recorded and the balance remains at 90.",
          ),
          images: ["prediction-13", "prediction-14", "prediction-15"],
          labels: en
            ? ["Countdown", "Submission closed", "Balance check"]
            : ["临近截止", "提交已关闭", "核对余额"],
        },
        {
          title: t("从积分流水查到判定依据", "Trace a pick"),
          text: t(
            "流水里只有充值 100 和 Lyra 提交的 10 点支出。用 LY-1048 打开记录，按时间对照参与截止、实际升空和判定时限。",
            "The wallet lists only the 100-credit top-up and the 10-credit Lyra pick. Follow LY-1048 to compare entry close, liftoff and cutoff.",
          ),
          images: ["prediction-16", "prediction-17", "prediction-18"],
          labels: en
            ? ["Wallet activity", "My picks", "Event timeline"]
            : ["积分流水", "我的预测", "事件时间线"],
        },
      ],
    },
    {
      id: "pearl",
      name: "Pearl",
      site: "https://pearl.eco/",
      type: "WEB + H5 / NETWORK DASHBOARD",
      note: t(
        "Yoyo Market · Pearl 网络数据看板。截图来自英文站，图中数据为当时的快照。",
        "Yoyo Market · Pearl Network Dashboard. Figures reflect the English site at capture time.",
      ),
      groups: [
        {
          title: t("全网算力与币价", "Network trends"),
          text: t(
            "在首页对照币价与算力，再到算力页查看等效显卡数量和每日发行量。",
            "Compare price and hashrate, then check the GPU equivalent and daily issuance.",
          ),
          images: ["pearl-home", "pearl-hashrate"],
          labels: [
            t("网络概览", "Overview"),
            t("算力与发行量", "Hashrate and issuance"),
          ],
        },
        {
          title: t("矿池分布与用电成本", "Pools and power costs"),
          text: t(
            "按算力份额和出块数比较矿池。切到计算器，输入当地电价，查看各型号显卡的盈亏平衡点。",
            "Compare pools by hashrate share and blocks found. Set the local electricity rate to see where each GPU breaks even.",
          ),
          images: ["pearl-pools", "pearl-mining"],
          labels: [
            t("矿池分布", "Pool distribution"),
            t("显卡计算器", "GPU calculator"),
          ],
        },
        {
          title: t("单卡收支与压力测试", "GPU costs and stress test"),
          text: t(
            "先看每天的收入和电费，再选一张显卡，查看币价、算力或电价变化对估算结果的影响。",
            "Compare daily revenue and power costs. Select one GPU to test changes in price, hashrate and electricity rates.",
          ),
          images: ["pearl-margin", "pearl-gpu"],
          labels: [
            t("每日收支", "Daily costs"),
            t("单卡压力测试", "GPU stress test"),
          ],
        },
        {
          mobile: true,
          title: t("H5 · 看板与显卡对比", "Mobile · Dashboard and GPUs"),
          text: t(
            "手机上，算力和发行量上下排列。调整电价后，按型号查看每天扣除电费后的余额。",
            "On mobile, hashrate and issuance charts stack vertically. Set the electricity rate to compare daily margins by GPU.",
          ),
          images: [
            "h5-pearl-home",
            "h5-pearl-trend",
            "h5-pearl-mining",
            "h5-pearl-cost",
          ],
          labels: [
            t("网络概览", "Network overview"),
            t("算力走势", "Hashrate trend"),
            t("设置电价", "Electricity rate"),
            t("显卡收支对比", "GPU margins"),
          ],
        },
      ],
    },
    {
      id: "tennyo",
      name: "Tennyo",
      site: "https://tennyo-staking-web.vercel.app/#deposit",
      type: "WEB + H5 / PRL STAKING",
      note: t(
        "Yoyo Market · PRL 质押。钱包连接画面来自测试网，存入和提取使用本地模拟账户，不涉及真实资产或签名。",
        "Yoyo Market · PRL staking. Wallet selection is shown on the testnet site. Deposits and withdrawals use a local simulation with no real funds or signatures.",
      ),
      groups: [
        {
          title: t("连接钱包", "Connect a wallet"),
          text: t(
            "连接前列出两个网络各自的用途。浏览器没有检测到钱包时，弹窗提供 WalletConnect 入口，可改用手机钱包扫码。",
            "The landing page explains the role of each network. If no extension is detected, WalletConnect offers a mobile pairing option.",
          ),
          images: ["tn-home", "tn-wallet"],
          labels: [
            t("测试网入口", "Testnet entry"),
            t("选择连接方式", "Wallet options"),
          ],
        },
        {
          title: t("存入 PRL", "Deposit PRL"),
          text: t(
            "模拟钱包里有 20,000 PRL。输入 10,000 PRL 后，确认框再次列出金额、起算日和 365 天的参考日期。",
            "Enter 10,000 PRL from a simulated balance of 20,000. The review shows the amount, start date and 365-day reference date.",
          ),
          images: ["tn-amount", "tn-review"],
          labels: [
            t("填写金额", "Enter amount"),
            t("核对存入信息", "Review deposit"),
          ],
        },
        {
          title: t("本金与可提额度", "Principal and allowance"),
          text: t(
            "存入成功后，本金已记入账户，提取额度还没累积。选择提取 1,000 PRL，页面会显示还缺多少 sPRL。",
            "The deposit is recorded before any allowance accrues. Entering 1,000 PRL for withdrawal reveals the sPRL shortfall.",
          ),
          images: ["tn-position", "tn-gap"],
          labels: [
            t("存入记录", "Deposit record"),
            t("额度不足", "Insufficient allowance"),
          ],
        },
        {
          title: t("补足提取额度", "Cover the shortfall"),
          text: t(
            "用户可以等待额度累积，也可以查看报价。示例中用 20 USDC 换取 1,000 sPRL，原有本金保持不变。",
            "Wait for allowance to accrue or request a quote. In this example, 20 USDC covers 1,000 sPRL without changing principal.",
          ),
          images: ["tn-quote", "tn-ready"],
          labels: [
            t("模拟报价", "Simulated quote"),
            t("额度已补足", "Allowance available"),
          ],
        },
        {
          title: t("确认提取与等待结算", "Review and settlement"),
          text: t(
            "确认前列出将消耗的额度和剩余本金。提交后先锁定额度，结算完成前不能重复提取。",
            "Review the allowance cost and remaining principal. The pending state locks the allowance and prevents a duplicate withdrawal.",
          ),
          images: ["tn-withdraw", "tn-pending"],
          labels: [
            t("核对提取明细", "Review withdrawal"),
            t("等待结算", "Pending settlement"),
          ],
        },
        {
          title: t("核对余额与记录", "Reconcile the balance"),
          text: t(
            "结算完成后，质押本金降至 9,000 PRL，钱包余额增至 11,000 PRL。展开活动记录，可以逐笔核对存入、补足额度和提取。",
            "After settlement, 9,000 PRL remains staked and the wallet holds 11,000 PRL. Activity shows the deposit, allowance purchase and withdrawal.",
          ),
          images: ["tn-complete", "tn-activity"],
          labels: [
            t("剩余本金", "Remaining principal"),
            t("账户流水", "Account activity"),
          ],
        },
        {
          mobile: true,
          title: t("H5 · 钱包与质押", "Mobile · Wallet and staking"),
          text: t(
            "手机上从底部面板选择钱包。首图来自测试网，其余三张用模拟账户展示金额填写、存入确认和提取待结算状态。",
            "Choose a wallet from the bottom sheet on the testnet site. The next three screens show a simulated deposit, review and pending withdrawal.",
          ),
          images: [
            "h5-tn-wallet",
            "h5-tn-amount",
            "h5-tn-review",
            "h5-tn-pending",
          ],
          labels: [
            t("选择钱包", "Choose a wallet"),
            t("输入金额", "Enter amount"),
            t("确认存入", "Review deposit"),
            t("提取待结算", "Pending withdrawal"),
          ],
        },
      ],
    },
  ];
  return (
    <div className="consumer-work">
      <nav aria-label={t("项目目录", "Project index")}>
        {projects.map((p) => (
          <a key={p.id} href={"#" + p.id}>
            {p.name} ↓
          </a>
        ))}
        <a href="#jd">{t("京东", "JD")} ↓</a>
      </nav>
      {projects.map((p, index) => (
        <section key={p.id} id={p.id} className="consumer-study">
          <div className="consumer-meta">
            <span>
              MOKA　/　0{index + 1}　·　{p.type}
            </span>
            {p.site && (
              <a href={p.site} target="_blank" rel="noopener noreferrer">
                {p.id === "tennyo"
                  ? t("访问测试网", "Testnet")
                  : t("访问英文站", "Live site")}{" "}
                ↗
              </a>
            )}
          </div>
          <h2>{p.name}</h2>
          <p className="consumer-note">{p.note}</p>
          <div className="case-index">
            {p.groups.map((g, i) => (
              <a key={g.title} href={"#" + (g.id ?? "case-" + g.images[0])}>
                <small>{String(i + 1).padStart(2, "0")}</small>
                {g.title}
              </a>
            ))}
          </div>
          {p.groups.map((g, i) => (
            <div
              className="flow-group"
              key={g.title}
              id={g.id ?? "case-" + g.images[0]}
            >
              <div className="flow-head">
                <h3>
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  {g.title}
                </h3>
                <p>{g.text}</p>
              </div>
              <div
                className={
                  g.mobile ? "consumer-images mobile-shots" : "consumer-images"
                }
              >
                {g.images.map((img, n) => {
                  const src = "/consumer/" + img + ".png";
                  const desktop =
                    !g.mobile &&
                    (p.id === "oripa" || p.id === "pearl" || p.id === "tennyo");
                  return (
                    <div key={img}>
                      <Image
                        src={src}
                        id={
                          !g.mobile && p.id === "pearl" && n > 0
                            ? "case-" + img
                            : undefined
                        }
                        alt={g.labels[n]}
                        width={desktop ? 1440 : 390}
                        height={desktop ? 920 : 844}
                        unoptimized
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
