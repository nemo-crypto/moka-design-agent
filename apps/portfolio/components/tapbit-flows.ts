export const flows = {
  futures: [
    {
      zh: "保证金与杠杆",
      en: "Margin and leverage",
      screens: [
        ["futures/margin-mode", "保证金模式", "Margin mode", 680, 966],
        [
          "futures/leverage-adjustment",
          "调整杠杆",
          "Leverage adjustment",
          680,
          680,
        ],
        ["futures/add-margin", "追加保证金", "Add margin", 680, 680],
        ["futures/estimated-pnl", "预估盈亏", "Estimated PnL", 680, 680],
      ],
    },
    {
      zh: "开仓与平仓确认",
      en: "Order confirmations",
      screens: [
        ["futures/confirm-short", "开空确认", "Confirm short", 680, 680],
        ["futures/trigger-order", "触发价与委托价", "Trigger order", 680, 680],
        ["futures/close-quantity", "平仓数量", "Close quantity", 680, 680],
        ["futures/estimated-loss", "预估亏损提示", "Estimated loss", 680, 680],
      ],
    },
    {
      zh: "合约计算器",
      en: "Futures calculator",
      screens: [
        ["futures/select-contract", "选择合约", "Select contract", 720, 612],
        ["futures/roe-target", "按收益率计算", "ROE target", 720, 612],
        ["futures/profit-target", "按收益额计算", "Profit target", 720, 612],
        [
          "futures/isolated-liquidation-price",
          "逐仓强平价",
          "Isolated liquidation price",
          720,
          612,
        ],
      ],
    },
    {
      zh: "止盈止损设置",
      en: "Take profit and stop loss",
      screens: [
        ["futures/order-types", "市价与限价", "Order types", 680, 900],
        [
          "futures/entire-position",
          "整仓止盈止损",
          "Entire position",
          680,
          900,
        ],
        ["futures/partial-position", "部分仓位", "Partial position", 680, 900],
        [
          "futures/partial-stop-loss",
          "部分仓位止损",
          "Partial stop loss",
          680,
          900,
        ],
      ],
    },
    {
      zh: "条件单与改单",
      en: "Conditional orders",
      screens: [
        ["futures/full-take-profit", "整仓止盈", "Full take profit", 680, 760],
        ["futures/long-triggers", "多仓触发条件", "Long triggers", 680, 900],
        ["futures/short-triggers", "空仓触发条件", "Short triggers", 680, 900],
        ["futures/edit-price", "修改委托价", "Edit price", 680, 760],
      ],
    },
    {
      zh: "H5 · 风险问答",
      en: "H5 · Risk checks",
      screens: [
        ["futures/risk-question", "风险问答", "Risk question", 375, 874],
        [
          "futures/incorrect-response",
          "答错提示",
          "Incorrect response",
          375,
          874,
        ],
        ["futures/correct-response", "答对反馈", "Correct response", 375, 874],
        ["futures/final-question", "最后一题", "Final question", 375, 874],
      ],
    },
    {
      zh: "H5 · 持仓操作",
      en: "H5 · Position controls",
      screens: [
        ["futures/contract-picker", "切换合约", "Contract picker", 375, 812],
        [
          "futures/long-and-short-leverage",
          "多空杠杆",
          "Long and short leverage",
          375,
          874,
        ],
        ["futures/margin-sheet", "调整保证金", "Margin sheet", 375, 874],
        ["futures/market-close", "市价平仓", "Market close", 375, 874],
      ],
    },
    {
      zh: "H5 · 止盈止损",
      en: "H5 · Exit orders",
      screens: [
        ["futures/exit-presets", "开仓预设", "Exit presets", 375, 812],
        ["futures/full-exit", "整仓止盈", "Full exit", 375, 812],
        ["futures/fixed-quantity", "定量止盈", "Fixed quantity", 375, 812],
        ["futures/partial-stop", "部分止损", "Partial stop", 375, 812],
      ],
    },
    {
      zh: "H5 · 委托管理",
      en: "H5 · Order management",
      screens: [
        ["futures/trigger-orders", "触发委托", "Trigger orders", 348, 1024],
        ["futures/exit-orders", "止盈止损委托", "Exit orders", 348, 1024],
        ["futures/price-change", "修改价格", "Price change", 375, 812],
        [
          "futures/execution-warning",
          "立即成交提示",
          "Execution warning",
          375,
          812,
        ],
      ],
    },
  ],
  spot: [
    {
      zh: "账户划转",
      en: "Account transfers",
      screens: [
        ["spot/from-spot", "现货转出", "From spot", 680, 680],
        ["spot/pending-balance", "待结算余额", "Pending balance", 680, 680],
        ["spot/transfer-limits", "可转金额说明", "Transfer limits", 680, 680],
      ],
    },
    {
      zh: "H5 · 行情与下单",
      en: "H5 · Markets and orders",
      screens: [
        ["spot/pair-selection", "选择币对", "Pair selection", 375, 812],
        ["spot/market-chart", "行情走势", "Market chart", 375, 812],
        ["spot/token-information", "币种资料", "Token information", 335, 1024],
        ["spot/limit-buy", "限价买入", "Limit buy", 375, 975],
      ],
    },
    {
      zh: "H5 · 卖出与划转",
      en: "H5 · Selling and transfers",
      screens: [
        ["spot/limit-sell", "限价卖出", "Limit sell", 364, 1024],
        ["spot/account-selection", "切换账户", "Account selection", 375, 812],
        [
          "spot/settlement-balance",
          "待结算资金",
          "Settlement balance",
          375,
          812,
        ],
        ["spot/transfer-notice", "划转限制提示", "Transfer notice", 375, 812],
      ],
    },
  ],
  trader: [
    {
      zh: "交易品种与分润",
      en: "Trading pairs and profit sharing",
      screens: [
        ["trader/edit-symbols", "编辑交易品种", "Edit symbols", 1000, 680],
        ["trader/no-results", "无匹配结果", "No results", 1000, 680],
        ["trader/profit-sharing", "分润说明", "Profit sharing", 460, 215],
      ],
    },
    {
      zh: "个人资料设置",
      en: "Trader profile",
      screens: [
        ["trader/edit-bio", "编辑简介", "Edit bio", 460, 377],
        ["trader/display-name", "修改昵称", "Display name", 460, 254],
        ["trader/profile-photo", "更换头像", "Profile photo", 460, 356],
      ],
    },
    {
      zh: "H5 · 分润与资料编辑",
      en: "H5 · Earnings and profile",
      screens: [
        ["trader/profit-sheet", "分润说明", "Profit sheet", 390, 812],
        ["trader/bio-sheet", "修改简介", "Bio sheet", 390, 812],
        ["trader/name-sheet", "设置昵称", "Name sheet", 390, 812],
        ["trader/photo-sheet", "上传头像", "Photo sheet", 390, 812],
      ],
    },
  ],
  follower: [
    {
      zh: "H5 · 交易员与跟单设置",
      en: "H5 · Trader and copy settings",
      screens: [
        ["follower/trader-profile", "交易员资料", "Trader profile", 375, 256],
        [
          "follower/cumulative-profit",
          "累计收益",
          "Cumulative profit",
          343,
          350,
        ],
        ["follower/select-symbols", "选择交易品种", "Select symbols", 375, 812],
        ["follower/empty-search", "搜索无结果", "Empty search", 375, 812],
      ],
    },
  ],
} as const;
