"use client";
import { useState } from "react";
import { CreditCard, Snowflake } from "lucide-react";

export function WalletCardDemo({ en }: { en: boolean }) {
  const t = (zh: string, eng: string) => (en ? eng : zh);
  const [step, setStep] = useState<
    | "apply"
    | "review"
    | "fund"
    | "active"
    | "verify"
    | "paid"
    | "freeze"
    | "frozen"
  >("apply");
  const [paid, setPaid] = useState(false);
  const balance = paid ? 75 : 99;
  const funded = !["apply", "review", "fund"].includes(step);
  const back = paid ? "paid" : "active";
  const stages = {
    apply: [
      t("开通虚拟 U 卡", "Open a virtual card"),
      t("模拟申请，无需提交个人信息。", "No personal details are needed."),
      t("申请开卡", "Apply"),
      "review",
    ],
    review: [
      t("身份审核中", "Review in progress"),
      t(
        "资料已提交，审核通过后即可充值。",
        "Once approved, you can fund the card.",
      ),
      t("模拟审核通过", "Simulate approval"),
      "fund",
    ],
    fund: [
      t("首次充值", "First top-up"),
      t(
        "从钱包支付 100 USDC，扣除 1 美元服务费后，卡余额增加 99 美元。",
        "Pay 100 USDC from the wallet. The card receives $99 after a $1 fee.",
      ),
      t("确认充值", "Confirm top-up"),
      "active",
    ],
    active: [
      t("卡片已激活", "Card active"),
      t(
        "在 Studio Supply 消费 24 美元，体验支付验证。",
        "Try a $24 purchase at Studio Supply.",
      ),
      t("模拟消费", "Try a purchase"),
      "verify",
    ],
    verify: [
      t("验证这笔支付", "Verify purchase"),
      "Studio Supply　·　$24.00",
      t("确认支付", "Approve"),
      "paid",
    ],
    paid: [
      t("支付成功", "Payment approved"),
      t(
        "Studio Supply 扣款 24 美元，余额已更新。",
        "Studio Supply charged $24. Your balance has updated.",
      ),
      t("冻结卡片", "Freeze card"),
      "freeze",
    ],
    freeze: [
      t("确认冻结卡片？", "Freeze this card?"),
      t(
        "冻结后将暂停新消费，卡内余额保留。",
        "New payments will stop. The balance stays on the card.",
      ),
      t("确认冻结", "Confirm freeze"),
      "frozen",
    ],
    frozen: [
      t("卡片已冻结", "Card frozen"),
      t(
        "已暂停新消费，解冻后可恢复使用。",
        "Payments are paused until the card is unfrozen.",
      ),
      t("解冻卡片", "Unfreeze"),
      back,
    ],
  } as const;
  const [title, desc, label, next] = stages[step];
  return (
    <div className="wallet-demo" data-step={step}>
      <div className="wallet-plastic">
        <strong>Bitget Wallet　/　Card</strong>
        {step === "frozen" ? <Snowflake /> : <CreditCard />}
        <b>{funded ? "$" + balance + ".00" : "$0.00"}</b>
        <span>••••　••••　••••　0428</span>
      </div>
      <div>
        <small>
          {t("U 卡交互演示 · 模拟数据", "CARD DEMO · SIMULATED DATA")}
        </small>
        <div aria-live="polite">
          <h3>{title}</h3>
          <p>{desc}</p>
        </div>
        <div className="wallet-controls">
          <button
            onClick={() => {
              if (step === "verify") setPaid(true);
              setStep(next);
            }}
          >
            {label}
          </button>
          {step === "active" && (
            <button onClick={() => setStep("freeze")}>
              {t("冻结卡片", "Freeze card")}
            </button>
          )}
          {step === "freeze" && (
            <button onClick={() => setStep(back)}>{t("取消", "Cancel")}</button>
          )}
          {step === "verify" && (
            <button onClick={() => setStep("active")}>
              {t("拒绝支付", "Decline")}
            </button>
          )}
          {step !== "apply" && (
            <button
              onClick={() => {
                setPaid(false);
                setStep("apply");
              }}
            >
              {t("重新体验", "Restart")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
