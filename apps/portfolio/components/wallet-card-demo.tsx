"use client";
import { useState } from "react";
import {
  Settings,
  BadgeDollarSign,
  Headphones,
  Home,
  TrendingUp,
  ArrowLeftRight,
  CircleDollarSign,
  Landmark,
  Smartphone,
  ScanLine,
  Hotel,
  ShoppingCart,
  Contact as CardSim,
  ChevronLeft,
  ChevronRight,
  Gift,
  Wallet,
  CreditCard,
  LayoutGrid,
  Eye,
  EyeOff,
  Nfc,
  Delete,
  Check,
  Snowflake,
  Lock,
  ShieldCheck,
  Wifi,
  BatteryFull,
  Signal,
  CircleHelp,
  ChevronDown,
  X,
  Clock,
  ArrowDownLeft,
  ShoppingBag,
} from "lucide-react";
import "./wallet-card-demo.css";

type Step =
  | "settings"
  | "declined"
  | "pay"
  | "apply"
  | "kyc"
  | "topup"
  | "topreview"
  | "active"
  | "auth"
  | "paid"
  | "bill"
  | "freeze"
  | "frozen"
  | "manage"
  | "reward"
  | "assets"
  | "gold"
  | "claimed"
  | "invite"
  | "physical"
  | "limits"
  | "details"
  | "added";
export function WalletCardDemo({
  en,
  initial = "pay",
}: {
  en: boolean;
  initial?: Step;
}) {
  const t = (a: string, b: string) => (en ? b : a);
  const [step, go] = useState<Step>(initial);
  const [balance, setBalance] = useState(
    ["apply", "kyc", "topup", "topreview"].includes(initial) ? 0 : 100,
  );
  const [spent, setSpent] = useState(
    ["paid", "bill", "manage", "freeze", "frozen", "limits"].includes(initial),
  );
  const [frozen, setFrozen] = useState(initial === "frozen");
  const [amount, setAmount] = useState(
    ["topup", "topreview", "added"].includes(initial) ? "100" : "",
  );
  const available = Number((500 - balance).toFixed(2));
  const [visible, show] = useState(false);
  const [gold, setGold] = useState(initial === "gold" || initial === "claimed");
  const [claimed, claim] = useState(initial === "claimed");
  const [reward, setReward] = useState(initial === "claimed" ? 0 : 1.2);
  const funds = balance - (spent ? 24 : 0);
  const money = (n: number) => "$" + n.toFixed(2);
  const home = () => go(frozen ? "frozen" : "active");
  const move = (to: Step) => () => go(to);
  const main = (label: string, fn: () => void, off = false) => (
    <button className="wc-primary" disabled={off} onClick={fn}>
      {label}
    </button>
  );
  const arrow = <ChevronRight size={16} />;
  const row = (key: string, value: string) => (
    <div className="wc-row">
      <span>{key}</span>
      <b>{value}</b>
    </div>
  );
  const sheet = (label: string, body: React.ReactNode, close = home) => (
    <div className="wc-shade">
      <div className="wc-sheet">
        <strong>{label}</strong>
        <button aria-label={t("关闭", "Close")} onClick={close}>
          <X />
        </button>
        {body}
      </div>
    </div>
  );
  const receipt = (
    <>
      <div className="wc-row">
        <ShoppingBag />
        Studio Supply<b>−$24.00</b>
      </div>
      {row(t("卡号", "Card"), "•••• 0428")}
      {row(t("状态", "Status"), t("已完成", "Completed"))}
    </>
  );
  const title: Partial<Record<Step, string>> = {
    topup: t("充值", "Top up"),
    topreview: t("确认充值", "Review"),
    bill: t("交易记录", "Transactions"),
    auth: "3D Secure",
    paid: t("付款详情", "Payment"),
    reward: t("U 卡返现", "Cashback"),
    assets: t("切换返现资产", "Reward asset"),
    gold: t("U 卡返现", "Cashback"),
    claimed: t("U 卡返现", "Cashback"),
    apply: "Bitget Wallet Card",
    kyc: t("申请进度", "Application"),
  };
  const face = (
    <div className={"wc-face" + (frozen ? " ice" : "")}>
      <svg viewBox="0 0 340 190" aria-hidden="true">
        {Array.from({ length: 23 }, (_, i) => (
          <path
            key={i}
            d="M142 60 Q124 38 150 38 H187 Q202 38 215 52 L251 89 Q257 95 251 101 L215 138 Q202 152 187 152 H150 Q124 152 142 130 L172 95Z"
            transform={
              "translate(197 95) scale(" +
              (0.45 + i * 0.115) +
              ") translate(-197 -95)"
            }
            stroke="#909095"
            fill="none"
            strokeWidth=".48"
          />
        ))}
      </svg>
      <div className="wc-row">
        <Nfc />
        <i className="wc-mc" />
        {frozen && <Snowflake />}
      </div>
      <span>
        {frozen ? t("已冻结", "Frozen") : t("可用余额", "Available balance")}
      </span>
      <strong>
        {money(funds)} {arrow}
      </strong>
      <div className="wc-row">
        <b>****　0428</b>
        <button onClick={move("details")}>
          <Eye />
          {t("查看", "View")}
        </button>
      </div>
    </div>
  );
  const shortcuts = [
    ["invite", Gift, t("邀请码", "Invite")],
    ["settings", Settings, t("卡片设置", "Settings")],
    ["limits", BadgeDollarSign, t("卡片交易额度", "Card limits")],
    ["manage", LayoutGrid, t("更多", "More")],
  ] as const;
  const asset = gold ? t("黄金", "Gold") : "USDC";
  const remaining = spent ? 176 : 200;
  const dashboard = (
    <>
      <div className="wc-panel">
        {face}
        <div className="wc-short">
          {shortcuts.map(([id, I, label]) => (
            <button key={id} onClick={move(id)}>
              <I />
              {label}
            </button>
          ))}
        </div>
      </div>
      <button className="wc-panel wc-promo" onClick={move("reward")}>
        <strong>
          2% {asset} {t("返现", "cashback")} ◎ {arrow}
        </strong>
        <span>
          <i
            style={{
              background:
                "linear-gradient(90deg,#62edf9 " +
                (spent ? 12 : 1) +
                "%,#edf1f2 0)",
            }}
          />
          <b>3%</b>
        </span>
        <small>
          {t(
            "再消费 $" + remaining + " 即可在本月及次月享受 3% 返现",
            "Spend $" + remaining + " more for 3% this month and next",
          )}
        </small>
      </button>
      <button className="wc-panel wc-list" onClick={move("bill")}>
        <strong>
          {t("交易记录", "Transactions")}　🇺🇸 USD ﹀ {arrow}
        </strong>
        {row(
          spent ? "Studio Supply" : t("退款", "Refund"),
          spent ? "−24.00 USD" : "+12.00 USD",
        )}
        <small>2025/04/18　14:32</small>
        {row(
          spent ? t("充值", "Top-up") : "Studio Supply",
          spent ? "+" + money(balance) : "−12.00 USD",
        )}
      </button>
      {frozen
        ? main(t("解冻卡片", "Unfreeze"), () => {
            setFrozen(false);
            go("active");
          })
        : main(
            t("立即充值", "Top up"),
            () => {
              setAmount("");
              go("topup");
            },
            !available,
          )}
    </>
  );
  const rewardPage = (
    <>
      <div className="wc-panel">
        {row(t("待领取返现", "Claimable"), money(reward))}
        {main(
          t("领取", "Claim"),
          () => {
            claim(true);
            setReward(0);
            go("claimed");
          },
          claimed,
        )}
      </div>
      <div className="wc-panel">
        {row(t("累计返现", "Lifetime"), "$4.80")}
        {row(t("本月消费", "This month"), money(spent ? 24 : 0))}
      </div>
      <button className="wc-panel" onClick={move("assets")}>
        {asset}　{t("切换", "Change")}
        {arrow}
      </button>
      <div className="wc-panel">
        {row(
          t("返现记录", "Reward history"),
          claimed ? t("已领取", "Claimed") : t("待领取", "Available"),
        )}
        {row("04 / 18", "+$1.20")}
      </div>
    </>
  );
  const input = (s: string) => {
    let n = s === "⌫" ? amount.slice(0, -1) : amount + s;
    if (/^\d{0,4}(\.\d{0,2})?$/.test(n) && Number(n) <= available)
      setAmount(n === "." ? "0." : n.replace(/^0+(?=\d)/, ""));
  };
  const charge = Number(amount);
  const start = (to: Step) => {
    if (to === "auth" && (spent || frozen || funds < 24)) return;
    go(to);
  };
  const navigation = (
    <div className="wc-nav">
      {[Home, TrendingUp, ArrowLeftRight, CircleDollarSign, Wallet].map(
        (Icon, i) => (
          <span key={i}>
            <Icon />
            {
              [
                t("首页", "Home"),
                t("行情", "Markets"),
                t("交易", "Trade"),
                "Pay",
                t("钱包", "Wallet"),
              ][i]
            }
          </span>
        ),
      )}
    </div>
  );
  const pay = (
    <div className="wc-pay">
      <div className="wc-row">
        <span className="wc-avatar">❯</span>
        <span>
          🇨🇳 <ChevronDown />
        </span>
      </div>
      <div className="wc-row">
        <a className="wc-service" href="#case-bgw-virtual1">
          <Landmark />
          {t("虚拟账户", "Account")}
        </a>
        <a className="wc-service" href="#case-bgw-mobile1">
          <Smartphone />
          {t("手机充值", "Mobile")}
        </a>
        <a className="wc-service" href="#case-bgw-scan1">
          <ScanLine />
          {t("扫码支付", "Scan")}
        </a>
      </div>
      <div className="wc-bank">
        <button onClick={home}>
          <CreditCard />　{t("U 卡", "Card")}
          <b>{money(funds)}</b>
          <small>****　0428</small>
        </button>
        <button
          disabled={frozen || !available}
          onClick={() => {
            setAmount("");
            go("topup");
          }}
        >
          {frozen ? t("已冻结", "Frozen") : t("充值", "Top up")}
        </button>
      </div>
      <div className="wc-shop">
        <b>{t("购物狂欢，低至 2 折", "Shopping deals")}</b>
        <small>
          {t(
            "礼品卡、游戏充值、eSIM、机票和酒店",
            "Gift cards, games, eSIM and travel",
          )}
        </small>
        <strong>
          80%
          <br />
          OFF
        </strong>
      </div>
      <div className="wc-row">
        {t("购物", "Shop")}
        {arrow}
      </div>
      <div className="wc-row">
        {[Hotel, CardSim, ShoppingCart].map((Icon, i) => (
          <span key={i}>
            <Icon />
            {
              [
                t("全球甄选酒店", "Hotels"),
                "eSIMs",
                t("电商礼品卡", "Gift cards"),
              ][i]
            }
          </span>
        ))}
      </div>
      <button onClick={move("bill")} className="wc-row">
        {t("最近交易", "Recent transactions")}
        {arrow}
      </button>
      <button onClick={move("bill")} className="wc-row">
        <CreditCard />
        {spent ? "Studio Supply" : t("充值", "Top-up")}
        <b>{spent ? "−24.00" : "+" + balance.toFixed(2)} USD</b>
      </button>
      {navigation}
    </div>
  );
  return (
    <div className="wallet-demo" data-step={step}>
      <div className="wc-device">
        <div className="wc-phone">
          <div className="wc-status">
            9:41 <b>❯ Bitget Wallet</b>
            <Signal />
            <Wifi />
            <BatteryFull />
          </div>
          {step === "pay" ? (
            pay
          ) : (
            <>
              <div className="wc-bar">
                <button
                  aria-label={t("返回", "Back")}
                  onClick={
                    step === "active" || step === "frozen" ? move("pay") : home
                  }
                >
                  <ChevronLeft />
                </button>
                {title[step] || t("U 卡", "Card")}
                <Headphones />
              </div>
              <div className="wc-content" key={step}>
                {step === "apply" ? (
                  <>
                    <div className="wc-mini">
                      <i />
                    </div>
                    <div className="wc-heading">
                      {t(
                        "每一次消费，都在累积资产",
                        "Earn rewards as you spend",
                      )}
                    </div>
                    <div className="wc-panel">
                      {t("用卡权益", "Benefits")}
                      {row(t("卡片类型", "Type"), t("虚拟卡", "Virtual card"))}
                      {row(t("结算币种", "Currency"), "USD")}
                    </div>
                    {main(t("立即申请", "Apply"), move("kyc"))}
                  </>
                ) : step === "kyc" ? (
                  <>
                    <Clock size={62} />
                    <div className="wc-heading">
                      {t("身份审核中", "Under review")}
                    </div>
                    <div className="wc-panel">
                      {row(t("账户验证", "Account"), "✓")}
                      {row(t("资料提交", "Documents"), "✓")}
                      {row(t("身份审核", "Identity"), t("审核中", "Pending"))}
                    </div>
                    {main(
                      t("模拟审核通过", "Simulate approval"),
                      move("topup"),
                    )}
                  </>
                ) : step === "topup" || step === "topreview" ? (
                  <>
                    <div className="wc-token">
                      Ⓢ　USDC : {available.toFixed(2)} <ChevronDown />
                    </div>
                    <div className="wc-value">
                      {amount || 0} USDC<small>≈ {money(charge)}</small>
                    </div>
                    <div className="wc-ratios">
                      {[25, 50, 75, 100].map((n) => (
                        <button
                          onClick={() =>
                            setAmount(
                              String(
                                Math.floor(
                                  (Math.round(available * 100) * n) / 100,
                                ) / 100,
                              ),
                            )
                          }
                          key={n}
                        >
                          {n}%
                        </button>
                      ))}
                    </div>
                    <div className="wc-keys">
                      {"123456789.0⌫".split("").map((s) => (
                        <button key={s} aria-label={s} onClick={() => input(s)}>
                          {s === "⌫" ? <Delete /> : s}
                        </button>
                      ))}
                    </div>
                    {main(t("下一步", "Continue"), move("topreview"), !charge)}
                    {step === "topreview" &&
                      sheet(
                        t("确认充值", "Review top-up"),
                        <>
                          {row(t("支付金额", "Pay"), charge + " USDC")}
                          {row(t("卡片尾号", "Card"), "0428")}
                          {row(t("预计入账", "Card credit"), money(charge))}
                          {main(t("确认充值", "Confirm top-up"), () => {
                            setBalance((v) => Number((v + charge).toFixed(2)));
                            go("added");
                          })}
                        </>,
                        move("topup"),
                      )}
                  </>
                ) : step === "auth" || step === "paid" ? (
                  <>
                    {step === "paid" ? (
                      <Check size={58} />
                    ) : (
                      <ShieldCheck size={58} />
                    )}
                    <div className="wc-heading">$24.00</div>
                    <div className="wc-panel">
                      {row(t("商户", "Merchant"), "Studio Supply")}
                      {row(t("U 卡", "Card"), "•••• 0428")}
                      {row(
                        t("状态", "Status"),
                        step === "paid"
                          ? t("支付成功", "Paid")
                          : t("待验证", "Pending"),
                      )}
                    </div>
                    {step === "auth" ? (
                      <>
                        {main(t("确认支付", "Approve"), () => {
                          setSpent(true);
                          go("paid");
                        })}
                        <button onClick={move("declined")}>
                          {t("拒绝支付", "Decline")}
                        </button>
                      </>
                    ) : (
                      main(t("查看账单", "View history"), move("bill"))
                    )}
                  </>
                ) : step === "declined" ? (
                  <>
                    <Lock />
                    <div className="wc-heading">
                      {t("已拒绝支付", "Payment declined")}
                    </div>
                    <div className="wc-panel">
                      {row(t("商户", "Merchant"), "Studio Supply")}
                      {row(t("实际扣款", "Charged"), "$0.00")}
                    </div>
                    {main(t("返回 U 卡", "Back to card"), home)}
                  </>
                ) : step === "bill" ? (
                  <>
                    <div className="wc-panel">
                      {row(t("可用余额", "Available"), money(funds))}
                    </div>
                    {spent && <div className="wc-panel">{receipt}</div>}
                    <div className="wc-panel">
                      <div className="wc-row">
                        <ArrowDownLeft />
                        {t("充值", "Top-up")}
                        <b>+{money(balance)}</b>
                      </div>
                    </div>
                    {main(t("返回 U 卡", "Back to card"), home)}
                  </>
                ) : ["reward", "gold", "claimed"].includes(step) ? (
                  rewardPage
                ) : step === "assets" ? (
                  <>
                    <div className="wc-medal">Au</div>
                    <div className="wc-heading">Gold</div>
                    <div className="wc-panel">
                      {t("选择返现资产", "Cashback asset")}
                      {(["USDC", "Gold"] as const).map((s) => (
                        <button
                          key={s}
                          className="wc-row"
                          onClick={() => {
                            setGold(s === "Gold");
                            go(s === "Gold" ? "gold" : "reward");
                          }}
                        >
                          {s}
                          {(s === "Gold") === gold ? <Check /> : arrow}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  dashboard
                )}
              </div>
              {step === "settings" &&
                sheet(
                  t("卡片设置", "Card settings"),
                  <>
                    <button className="wc-row" onClick={move("details")}>
                      {t("查看卡号", "View card")}
                      {arrow}
                    </button>
                    <button className="wc-row" onClick={move("freeze")}>
                      {frozen
                        ? t("解冻卡片", "Unfreeze")
                        : t("冻结卡片", "Freeze")}
                      {arrow}
                    </button>
                  </>,
                )}
              {step === "manage" &&
                sheet(
                  t("卡片管理", "Manage card"),
                  <>
                    <button className="wc-row" onClick={move("physical")}>
                      {t("实体卡", "Physical card")}
                      {arrow}
                    </button>
                    <button className="wc-row" onClick={move("freeze")}>
                      {frozen
                        ? t("解冻卡片", "Unfreeze")
                        : t("冻结卡片", "Freeze card")}
                      {arrow}
                    </button>
                  </>,
                )}
              {step === "freeze" &&
                sheet(
                  frozen
                    ? t("解冻卡片？", "Unfreeze?")
                    : t("冻结卡片？", "Freeze card?"),
                  <>
                    {row("•••• 0428", money(funds))}
                    {main(t("确认", "Confirm"), () => {
                      setFrozen(!frozen);
                      go(frozen ? "active" : "frozen");
                    })}
                    <button onClick={home}>{t("取消", "Cancel")}</button>
                  </>,
                )}
              {step === "added" &&
                sheet(
                  t("充值成功", "Top-up complete"),
                  <>
                    {row(t("已入账", "Credited"), money(charge))}
                    {main(t("完成", "Done"), home)}
                  </>,
                )}
              {step === "limits" &&
                sheet(
                  t("限额", "Limits"),
                  <>
                    {row(t("单笔上限", "Per transaction"), "$500.00")}
                    {row(
                      t("今日剩余额度", "Remaining today"),
                      money(spent ? 476 : 500),
                    )}
                  </>,
                )}
              {step === "invite" &&
                sheet(
                  t("邀请好友", "Invite friends"),
                  <span>{t("我的邀请码", "Invite code")}　DEMO2025</span>,
                )}
              {step === "physical" &&
                sheet(
                  t("实体卡", "Physical card"),
                  <span>
                    {t(
                      "此演示账户仅有虚拟卡",
                      "Virtual card only in this demo",
                    )}
                  </span>,
                )}
              {step === "details" &&
                sheet(
                  t("虚拟卡", "Virtual card"),
                  <button onClick={() => show(!visible)}>
                    {visible
                      ? "DEMO　0000　0000　0428"
                      : "••••　••••　••••　0428"}{" "}
                    {visible ? <EyeOff /> : <Eye />}
                  </button>,
                )}
            </>
          )}{" "}
        </div>
      </div>
      <div className="wc-guide">
        <small>
          {t("U 卡交互演示 · 模拟账户", "CARD DEMO · SIMULATED ACCOUNT")}
        </small>
        <h3>{t("试用 U 卡", "Try the card")}</h3>
        <p>
          {t(
            "在 Pay 点「充值」，或点 U 卡查看返现和账单。打开「更多」冻结卡片后，模拟支付会暂停。",
            "Top up in Pay, check cashback progress or freeze the card under More before trying a payment.",
          )}
        </p>
        <div className="wallet-controls">
          <button onClick={home}>{t("U 卡首页", "Card home")}</button>
          <button
            onClick={() => {
              setBalance(0);
              setSpent(false);
              setFrozen(false);
              setAmount("");
              show(false);
              go("apply");
            }}
          >
            {t("开卡流程", "Application")}
          </button>
          <button
            disabled={spent || frozen || funds < 24}
            onClick={() => start("auth")}
          >
            {frozen
              ? t("已冻结", "Frozen")
              : spent
                ? t("已支付", "Paid")
                : t("模拟支付 $24", "Pay $24")}
          </button>
          <button
            onClick={() => {
              setSpent(false);
              setBalance(100);
              setAmount("");
              show(false);
              claim(false);
              setReward(1.2);
              setGold(false);
              setFrozen(false);
              go("pay");
            }}
          >
            {t("重置", "Reset")}
          </button>
        </div>
      </div>
    </div>
  );
}
