import { TapbitLibrary } from "./tapbit-library";
import { WalletCardDemo } from "./wallet-card-demo";
import { ShotGroup } from "./shot-group";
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
      type: t(
        "预测市场 / Moka UI 改版",
        "PREDICTION MARKET / MOKA UI REDESIGN",
      ),
      note: t(
        "沿用 Yoyo Market 的业务流程，用 Moka UI 重新设计移动端界面。以世界杯冠军预测为例，从入金、下单到持仓和结算分享。以下为改版设计稿，账户、行情与赛果均为模拟数据。",
        "A mobile redesign using Moka UI and the original Yoyo Market flows. This World Cup example follows a deposit through an order, open positions and settlement. These design previews use simulated data.",
      ),
      groups: [
        {
          title: t("账户入口", "Account access"),
          text: t(
            "登入和注册共用一个入口。进入个人中心后，可以查看账户、入金或出金，也可以在设置里修改个人资料。",
            "Sign-in and registration share one entry. The profile brings together funding, withdrawals and account settings.",
          ),
          images: ["yoyo-login", "yoyo-profile", "yoyo-settings"],
          labels: en
            ? ["Sign in or register", "Profile", "Settings"]
            : ["登录与注册入口", "个人中心", "账户设置"],
        },
        {
          title: t("链上入金", "On-chain deposit"),
          text: t(
            "先对比两种入金方式的费用和到账时间。选择链上转账后，二维码下方列出地址，并提示仅支持 Arbitrum 网络的 USDC。",
            "Compare fees and processing times, then scan the code or copy the address. The network warning sits directly below it.",
          ),
          images: ["yoyo-method", "yoyo-deposit", "yoyo-dh"],
          labels: en
            ? ["Deposit methods", "USDC deposit address", "On-chain history"]
            : ["选择入金方式", "链上收款地址", "链上入金记录"],
        },
        {
          title: t("信用卡入金", "Card deposit"),
          text: t(
            "输入 14.99 美元时，页面提示最低金额为 15 美元。调整金额后可前往付款，回到入金记录查看处理状态。",
            "An amount of $14.99 triggers the $15 minimum notice. After correcting the amount, users can continue to payment and check their deposit history.",
          ),
          images: ["yoyo-minimum", "yoyo-credit", "yoyo-th"],
          labels: en
            ? [
                "Minimum amount notice",
                "Revised amount",
                "Card deposit history",
              ]
            : ["最低金额提示", "修改入金金额", "信用卡入金记录"],
        },
        {
          title: t("查找预测市场", "Find a market"),
          text: t(
            "首页推荐世界杯冠军预测。可以按足球分类浏览，也可以直接搜索球队，查看对应的市场和截止时间。",
            "The home feed features the World Cup. Browse the football category or search for a team to see its market and deadline.",
          ),
          images: ["yoyo-discover", "yoyo-tag", "yoyo-found"],
          labels: en
            ? ["Discover", "Football category", "Team search"]
            : ["发现页", "足球分类", "球队搜索结果"],
        },
        {
          title: t("比较球队走势", "Compare teams"),
          text: t(
            "在同一张图里比较几支球队，再点进阿根廷的市场。展开订单簿，可以看到不同价格下的买卖份数。",
            "Compare teams on one chart, then open Argentina’s market. The order book shows the number of shares available at each price.",
          ),
          images: ["yoyo-group", "yoyo-market", "yoyo-depth"],
          labels: en
            ? ["Team comparison", "Argentina market", "Order book"]
            : ["多球队走势", "单个市场详情", "订单簿"],
        },
        {
          title: t("市价单与限价单", "Market and limit orders"),
          text: t(
            "市价单直接填金额。换成限价单后，按每份 50 美分买入 20 份，总计 10 美元。提交成功后，实际成交情况还要看历史记录。",
            "A market order takes a dollar amount. The limit order requests 20 shares at 50¢ each. The receipt confirms submission. Trade history confirms execution.",
          ),
          images: ["yoyo-order", "yoyo-limit", "yoyo-done"],
          labels: en
            ? ["Market order", "Limit order", "Submission receipt"]
            : ["市价买入", "限价买入", "下单回执"],
        },
        {
          title: t("查看持仓", "Review positions"),
          text: t(
            "资产页将现金和持仓分开。示例中的 20 份持仓从每份 50 美分涨到 56 美分，当前价值 11.20 美元，浮盈 1.20 美元。",
            "The balance separates cash from holdings. At 56¢ per share, the 20 shares are worth $11.20, up $1.20 from the purchase price.",
          ),
          images: ["yoyo-watch", "yoyo-hold", "yoyo-pos"],
          labels: en
            ? ["Asset overview", "Open holdings", "Position detail"]
            : ["资产概览", "当前持仓", "持仓详情"],
        },
        {
          title: t("加仓与平仓", "Adjust a position"),
          text: t(
            "加仓时核对追加金额，平仓时可以按持仓比例选择卖出份数。两张面板分别演示操作，历史记录保留原始买单。",
            "The add screen shows the extra cost. The close screen offers percentage shortcuts. These are alternative previews. The history shows the original purchase.",
          ),
          images: ["yoyo-add", "yoyo-close", "yoyo-history"],
          labels: en
            ? ["Add preview", "Partial close preview", "Trade history"]
            : ["加仓预览", "部分平仓预览", "成交记录"],
        },
        {
          id: "prediction-result",
          title: t("结算与分享", "Settlement and sharing"),
          text: t(
            "假设预测正确，20 份合约共结算 20 美元，扣除 10 美元成本后净收益为 10 美元。分享时可在持仓和交易两种卡片间切换。",
            "In this simulated outcome, the $20 payout less the $10 cost leaves a $10 gain. Switch between position and trade summaries before sharing.",
          ),
          images: ["yoyo-settled", "yoyo-resultcard", "yoyo-tradecard"],
          labels: en
            ? ["Settlement record", "Position share card", "Trade share card"]
            : ["结算明细", "持仓分享卡", "交易分享卡"],
        },
        {
          title: t("出金与到账记录", "Withdrawals"),
          text: t(
            "先核对收款地址、网络和可用余额，再填写金额。提交后可以从历史记录查看这笔 4 USDC 的出金状态。",
            "Check the address, network and available balance before entering an amount. The withdrawal history shows the status of the 4 USDC transfer.",
          ),
          images: ["yoyo-withdraw", "yoyo-filled", "yoyo-wh"],
          labels: en
            ? ["Withdrawal form", "Address and amount", "Withdrawal history"]
            : ["出金表单", "核对地址与金额", "出金记录"],
        },
        {
          title: t("世界杯活动与排行", "World Cup and rankings"),
          text: t(
            "活动页提供单抽和十连抽。玩法说明列出球队档位和规则，收益榜可以按时间范围查看排名。",
            "The event offers single and ten-card draws. The rules explain team tiers, and the leaderboard lets users compare results by period.",
          ),
          images: ["yoyo-world", "yoyo-rules", "yoyo-rank"],
          labels: en
            ? ["World Cup event", "Draw rules", "Leaderboard"]
            : ["世界杯活动", "玩法说明", "收益排行榜"],
        },
        {
          title: t("个人偏好", "Preferences"),
          text: t(
            "头像、语言和默认下单金额都能在设置页直接修改。金额面板既提供常用选项，也可以手动输入。",
            "Edit the avatar, language and default order size in settings. Choose a preset amount or enter a custom value.",
          ),
          images: ["yoyo-avatar", "yoyo-language", "yoyo-amount"],
          labels: en
            ? ["Avatar picker", "Language picker", "Default amount"]
            : ["选择头像", "切换语言", "默认金额"],
        },
      ],
    },
    {
      id: "bitget-wallet",
      name: "Bitget Wallet",
      type: t(
        "多链钱包 / 移动端概念改版",
        "MULTICHAIN WALLET / MOBILE CONCEPT",
      ),
      note: t(
        "钱包余额、理财持仓和 U 卡余额分别记录。每笔交易都能看到钱从哪里扣、扣了多少、什么时候到账。按新版实机界面及公开流程重绘。2023 年 4 月为演示日期，非当时版本截图。账户、报价及收益均为模拟数据，功能因地区而异。",
        "Wallet funds, Earn holdings and card balances are tracked separately. Each flow shows the debit, fees and settlement. Reconstructed from newer screens and public guides. April 2023 dates and financial data are illustrative, not historical captures. Availability varies by region.",
      ),
      groups: [
        {
          title: t("钱包、账户与行情", "Wallet and markets"),
          text: t(
            "钱包页把现金和加密货币分开列出。点头像打开侧栏，可以管理钱包、查看邀请记录。底部导航切换到行情。",
            "Cash and crypto have separate balances. Open the profile drawer for accounts and referrals, or use the tab bar for markets.",
          ),
          images: [
            "bgw-assetsheet",
            "bgw-drawer",
            "bgw-referrals",
            "bgw-overview",
          ],
          labels: en
            ? ["Wallet", "Account drawer", "Invitations", "Markets"]
            : ["钱包总览", "账户侧栏", "邀请中心", "行情首页"],
        },
        {
          title: t("查看价格与交易记录", "Trading screens"),
          text: t(
            "在 BNB 详情页查看走势。交易页可以切换闪兑和限价，历史记录按代币、类型和状态筛选。",
            "Inspect BNB prices, switch between swaps and limit orders, then filter trade history by token, type or status.",
          ),
          images: ["bgw-bnb", "bgw-blank", "bgw-entry", "bgw-ledger"],
          labels: en
            ? ["BNB price", "Swap", "Limit order", "History"]
            : ["BNB价格", "闪兑", "限价", "交易历史"],
        },
        {
          title: t("从余额查到行情", "From balances to prices"),
          text: t(
            "代币名称下方保留网络名，右侧对齐市值和数量。切换网络、管理代币后，可以从行情榜进入 ETH 详情。",
            "Each balance pairs a token with its network. Switch networks, manage the token list and open the ETH chart from markets.",
          ),
          images: [
            "bgw-home",
            "bgw-networks",
            "bgw-tokens",
            "bgw-watch",
            "bgw-market",
          ],
          labels: en
            ? [
                "Wallet",
                "Network selection",
                "Manage tokens",
                "Markets",
                "ETH price",
              ]
            : ["钱包首页", "选择网络", "管理代币", "行情榜单", "ETH 详情"],
        },
        {
          title: t("跨链兑换，钱到哪了？", "Tracking a cross-chain swap"),
          text: t(
            "用 Ethereum 上的 240 USDC 兑换 Arbitrum 上的 ETH。确认前核对最低到账量和费用，提交后分别显示源链确认、跨链处理和目标链到账。",
            "Swap 240 USDC on Ethereum for ETH on Arbitrum. Review the minimum received and fees, then track source confirmation, bridging and final delivery.",
          ),
          images: [
            "bgw-swap",
            "bgw-slippage",
            "bgw-quote",
            "bgw-pending",
            "bgw-received",
          ],
          labels: en
            ? ["Swap", "Slippage", "Quote review", "Bridging", "Received"]
            : ["跨链兑换", "滑点设置", "确认报价", "跨链处理中", "目标链到账"],
        },
        {
          title: t(
            "限价单从提交到撤销",
            "Placing and cancelling a limit order",
          ),
          text: t(
            "市价 2,400 USDC，买入限价设为 2,320。订单未成交时可直接撤销，随后在历史挂单里按状态筛选，用同一个委托编号核对结果。",
            "A buy limit of 2,320 USDC sits below the 2,400 market price. Cancel the open order, filter history by status and match the order ID.",
          ),
          images: [
            "bgw-limit",
            "bgw-open",
            "bgw-cancel",
            "bgw-history",
            "bgw-filter",
          ],
          labels: en
            ? [
                "Buy limit",
                "Open order",
                "Cancelled",
                "Order history",
                "Status filter",
              ]
            : ["限价买入", "当前挂单", "撤销结果", "交易历史", "状态筛选"],
        },
        {
          title: t("转账前发现网络选错了", "Catching a network mismatch"),
          text: t(
            "地址格式与所选网络不符时，在输入框下方提示原因并禁用下一步。更正后再核对收款地址、网络费和对方收到的金额。",
            "An incompatible address blocks the next step. Once corrected, the review shows the recipient, network fee and amount delivered.",
          ),
          images: [
            "bgw-choose",
            "bgw-invalid",
            "bgw-send",
            "bgw-review",
            "bgw-sent",
          ],
          labels: en
            ? [
                "Choose asset",
                "Network mismatch",
                "Address corrected",
                "Transfer review",
                "Receipt",
              ]
            : ["选择资产", "网络不匹配", "修正地址", "确认转账", "转账回执"],
        },
        {
          title: t("充值到钱包", "Wallet deposits"),
          text: t(
            "选好 USDC 后再选网络。收款页把 Base 和地址放在一起，到账页保留网络确认和入账时间。",
            "Select USDC and its network. The address stays beside the network, and the receipt distinguishes confirmation from credit.",
          ),
          images: [
            "bgw-fund",
            "bgw-fundcoin",
            "bgw-fundnet",
            "bgw-address",
            "bgw-deposit",
          ],
          labels: en
            ? [
                "Funding methods",
                "Token",
                "Network",
                "Address",
                "Deposit receipt",
              ]
            : ["充值方式", "选择币种", "收款网络", "收款地址", "充值到账"],
        },
        {
          title: t("卖币提现到银行卡", "Cash out to a bank card"),
          text: t(
            "卖出 200 USDC，先看扣费后能收到多少。服务商确认后返回钱包提交，银行处理期间可以回查进度。",
            "Check the net proceeds on a 200 USDC sale, confirm with the provider and return to the wallet to submit and track the payout.",
          ),
          images: [
            "bgw-cash",
            "bgw-payout",
            "bgw-cashreview",
            "bgw-cashwait",
            "bgw-cashdone",
          ],
          labels: en
            ? [
                "Sell amount",
                "Payout method",
                "Review",
                "Processing",
                "Paid out",
              ]
            : ["卖出金额", "收款方式", "提现确认", "银行处理中", "提现到账"],
        },
        {
          title: t("稳定币理财申购", "Stablecoin Earn"),
          text: t(
            "产品详情先说明收益来源和风险。输入申购金额后，预估收益和剩余可用余额同时更新。",
            "Review the yield source and risks, then compare estimated daily earnings with the available balance after subscribing.",
          ),
          images: [
            "bgw-earn",
            "bgw-product",
            "bgw-subscribe",
            "bgw-earnreview",
            "bgw-earned",
          ],
          labels: en
            ? ["Earn", "Product details", "Amount", "Review", "Subscribed"]
            : ["理财首页", "产品详情", "输入金额", "确认申购", "申购成功"],
        },
        {
          title: t("查收益与赎回", "Earnings and redemption"),
          text: t(
            "从持仓查看每天的收益。全部赎回时，协议本息与平台加成分两笔到账，回执逐笔核对。",
            "Review daily earnings. The redemption receipt separates principal and protocol yield from the platform bonus.",
          ),
          images: [
            "bgw-holdings",
            "bgw-income",
            "bgw-redeem",
            "bgw-redeemreview",
            "bgw-redeemed",
          ],
          labels: en
            ? [
                "Holdings",
                "Daily earnings",
                "Redeem all",
                "Review",
                "Settlement",
              ]
            : ["持仓概览", "收益明细", "全部赎回", "确认赎回", "赎回到账"],
        },
        {
          title: t("U 卡开通与充值", "Card setup and top-up"),
          text: t(
            "从 Pay 进入银行卡。首次使用先申请并完成身份审核。已有卡片可以直接充值，确认前核对卡号尾数和入账金额。",
            "Apply and verify identity for a new card, or top up an existing one from Pay. Check the last four digits and the amount before confirming.",
          ),
          images: [
            "bgw-apply",
            "bgw-kyc",
            "bgw-pay",
            "bgw-topup",
            "bgw-topreview",
            "bgw-added",
          ],
          labels: en
            ? ["Apply", "Review", "Pay", "Amount", "Confirm", "Credited"]
            : [
                "申请开卡",
                "身份审核",
                "Pay首页",
                "输入金额",
                "核对充值",
                "充值成功",
              ],
        },
        {
          title: t("银行卡首页与常用设置", "Card and controls"),
          text: t(
            "卡面显示余额和尾号。邀请码、设置、交易额度和更多操作都放在卡片下方，往下是返现进度和最近交易。",
            "Balance and last four digits sit above four shortcuts. Cashback progress and recent transactions follow.",
          ),
          images: [
            "bgw-active",
            "bgw-invite",
            "bgw-settings",
            "bgw-details",
            "bgw-limits",
            "bgw-manage",
          ],
          labels: en
            ? [
                "Card",
                "Invite code",
                "Settings",
                "Card details",
                "Limits",
                "More",
              ]
            : ["银行卡", "邀请码", "卡片设置", "卡号查看", "交易额度", "更多"],
        },
        {
          title: t("支付、拒付与冻结", "Approve, decline or freeze"),
          text: t(
            "同一笔 24 美元的请求，拒绝时不扣款，确认后余额从 100 美元变为 76 美元。遇到陌生交易可以冻结卡片。",
            "Declining leaves the balance unchanged. Approval takes it from $100 to $76. Freeze the card to block another payment.",
          ),
          images: [
            "bgw-auth",
            "bgw-declined",
            "bgw-paid",
            "bgw-bill",
            "bgw-freeze",
            "bgw-frozen",
          ],
          labels: en
            ? ["Verify", "Declined", "Paid", "Statement", "Freeze", "Frozen"]
            : [
                "支付验证",
                "已拒绝",
                "支付成功",
                "卡片账单",
                "冻结确认",
                "已冻结",
              ],
        },
        {
          title: t("用卡服务与返现", "Card services and rewards"),
          text: t(
            "从最近交易核对消费与退款，或查看实体卡状态。返现页分别显示可领取金额、累计返现和领取记录。",
            "Review purchases and refunds, check physical card availability, or see available rewards and claim history.",
          ),
          images: [
            "bgw-paylog",
            "bgw-physical",
            "bgw-reward",
            "bgw-assets",
            "bgw-gold",
            "bgw-claimed",
          ],
          labels: en
            ? [
                "Recent activity",
                "Physical card",
                "Cashback",
                "Assets",
                "Selection",
                "Claimed",
              ]
            : [
                "最近交易",
                "实体卡",
                "返现明细",
                "返现资产",
                "切换结果",
                "领取记录",
              ],
        },
        {
          title: t("虚拟账户与银行入金", "Virtual account and bank deposits"),
          text: t(
            "申请美元账户后，审核进度和收款资料分开展示。银行转入 250 美元后，在同一笔记录里核对入账时间与收到的 USDC。",
            "Track application status, check account details and match a $250 bank deposit to the USDC credited to the wallet.",
          ),
          images: [
            "bgw-virtual1",
            "bgw-virtual2",
            "bgw-virtual3",
            "bgw-virtual4",
            "bgw-virtual5",
            "bgw-virtual6",
          ],
          labels: en
            ? [
                "Account type",
                "Verification",
                "Review",
                "Bank details",
                "Incoming transfer",
                "Credit",
              ]
            : [
                "开户类型",
                "资料确认",
                "审核进度",
                "收款账户",
                "入金记录",
                "入账详情",
              ],
        },
        {
          title: t("用钱包充话费", "Mobile top-up"),
          text: t(
            "先选地区，再输入手机号。套餐页把英镑面额和需要支付的 USDT 放在一起。钱包扣款后，订单会继续显示运营商的处理进度。",
            "Choose the region and number, compare GBP bundles in USDT, then follow the carrier confirmation after payment.",
          ),
          images: [
            "bgw-mobile1",
            "bgw-mobile2",
            "bgw-mobile3",
            "bgw-mobile4",
            "bgw-mobile5",
            "bgw-mobile6",
          ],
          labels: en
            ? [
                "Region",
                "Phone number",
                "Bundle",
                "Payment",
                "Carrier processing",
                "Receipt",
              ]
            : [
                "选择地区",
                "输入号码",
                "充值面额",
                "确认支付",
                "运营商处理",
                "充值成功",
              ],
        },
        {
          title: t("扫码支付与商户收款", "Scan to pay"),
          text: t(
            "以越南咖啡店为例，扫码后输入越南盾金额。确认时同时显示商户收款金额、钱包扣款币种和报价有效期。",
            "At a café in Vietnam, enter the price in VND, choose a token and check the merchant amount and quote expiry before paying.",
          ),
          images: [
            "bgw-scan1",
            "bgw-scan2",
            "bgw-scan3",
            "bgw-scan4",
            "bgw-scan5",
            "bgw-scan6",
          ],
          labels: en
            ? [
                "Scanner",
                "Regions",
                "Amount",
                "Payment method",
                "Review",
                "Receipt",
              ]
            : [
                "扫码入口",
                "支持地区",
                "输入金额",
                "支付方式",
                "报价确认",
                "付款凭证",
              ],
        },
        {
          title: t("转账时网络费不足", "Covering a network fee with GetGas"),
          text: t(
            "发送 USDC 时，钱包里的 ETH 不够支付网络费。给 GetGas 充值后，回到原来的转账页面，收款地址和金额都保留。",
            "When ETH is low, fund GetGas and return to the transfer with the recipient and USDC amount preserved.",
          ),
          images: [
            "bgw-gas1",
            "bgw-gas2",
            "bgw-gas3",
            "bgw-gas4",
            "bgw-gas5",
            "bgw-gas6",
          ],
          labels: en
            ? [
                "Low balance",
                "Estimate",
                "Top-up",
                "Review",
                "Resume transfer",
                "Fee history",
              ]
            : [
                "余额不足",
                "网络费估算",
                "充值金额",
                "确认充值",
                "返回转账",
                "费用明细",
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
        <a href="#tapbit">Tapbit ↓</a>
        <a href="#jd">{t("京东", "JD")} ↓</a>
        <a href="#wuba-data">{t("58同城", "58.com")} ↓</a>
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
              {g.images[0] === "bgw-apply" && <WalletCardDemo en={en} />}
              <ShotGroup
                en={en}
                project={p.id}
                mobile={!!g.mobile}
                desktop={
                  !g.mobile && ["oripa", "pearl", "tennyo"].includes(p.id)
                }
                images={g.images}
                labels={g.labels}
              />
            </div>
          ))}
        </section>
      ))}
      <TapbitLibrary en={en} />
    </div>
  );
}
