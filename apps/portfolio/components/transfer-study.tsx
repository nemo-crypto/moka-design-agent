"use client";

import { useState } from "react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import "./transfer-study.css";

const people = [
  ["Alex", "0x1234567890abcdef1234567890abcdef12345678"],
  ["Sam", "0x9876543210fedcba9876543210fedcba98765432"],
];
const balance = 1000, fee = 4;
const eth = (units: number) => Number((units / 10000).toFixed(4)) + " ETH";

export function TransferStudy({en}: {en: boolean}) {
  const t = (cn: string, eng: string) => en ? eng : cn;
  const [step, go] = useState(0);
  const [person, select] = useState(0);
  const [amount, enter] = useState("0.05");
  const [declined, decline] = useState(false);
  const [delayed, delay] = useState(false);
  const [name, address] = people[person];
  const valid = /^0(\.\d{1,4})?$|^[1-9]\d{0,5}(\.\d{1,4})?$/.test(amount);
  const units = valid ? Math.round(Number(amount) * 10000) : 0;
  const error = !units ? t("请输入正数，最多 4 位小数", "Enter a positive amount with up to 4 decimals")
    : units + fee > balance ? t("余额不足，请预留手续费", "Leave enough for the fee") : "";
  const steps = [
    [t("选择收款人", "Choose a recipient"), t("从常用地址开始。昵称方便辨认，完整地址和网络留给用户核对。","Start with saved recipients. A name helps recognition, while the full address and network allow verification.")],
    [t("填写金额", "Enter an amount"), t("余额里还要留出手续费。试着填入 0.1，再点「最大可转」，看看两者相差多少。","Enter 0.1, then try Max. The difference is the amount reserved for the network fee.")],
    [t("核对转账", "Review transfer"), t("收款人拿到多少、自己要付多少，分成两行。发现地址不对，可以回去换人，金额会保留。","Separate the amount received from the total debit. Going back to change the recipient preserves the amount.")],
    [t("确认签名", "Sign transfer"), t("拒签发生在提交之前。保留刚才填的内容，明确说明钱没转出，也没有生成交易。","Declining leaves the draft intact. No transfer has been submitted and no record is created.")],
    [t("等待确认", "Pending"), t("提交后只提供进度查询，防止误发第二笔。第一次查询模拟延迟，再查一次会得到最终结果。","Replace Send with a status check to prevent a duplicate. The first check simulates a delay. The second returns the result.")],
    [t("转账完成", "Confirmed"), t("回执同时显示实际转出总额和剩余余额。打开交易记录，可以用同一个编号重新找到这笔转账。","The receipt shows the total debit and remaining balance. The same ID leads back to this transfer in Activity.")],
    [t("交易记录", "Activity"), t("从记录返回回执，编号、收款地址和金额保持一致。重置后可以重新体验。","Reopen the receipt to verify the ID, address and amount. Reset to start another simulation.")],
  ];
  function reset() {
    go(0); select(0); enter("0.05"); delay(false); decline(false);
  }
  return (
    <section id="transfer" className="transfer" aria-label={t("转账流程案例","Transfer case study")}>
      <div className="transfer-story">
        <small>CASE 01　/　WEB3 · MOBILE</small>
        <h2>{t("转账发出去了吗？","Did my transfer go through?")}</h2>
        <p>{t("第一次给朋友转 0.05 ETH，用户要确认两件事。账户会扣多少？等了半天没到账，能不能再点一次？","A first-time sender wants to pay a friend 0.05 ETH. How much will leave the account? If the app keeps waiting, should they send again?")}</p>
        <p>{t("个人概念项目 · 流程设计、界面与交互原型","Independent concept · UX, UI and prototyping")}</p>
        <ol>{steps.map(([label], n) => <li key={label} aria-current={step === n ? "step" : undefined}>{n < step ? <Check size={13}/> : n+1} {label}</li>)}</ol>
        <div className="transfer-note" aria-live="polite"><b>{steps[step][0]}</b><p>{steps[step][1]}</p></div>
        <button onClick={reset}><RotateCcw size={16}/>{t("重置演示","Reset demo")}</button>
      </div>
      <div className="transfer-stage">
        <div className="wallet-demo">
          <div className="wd-brand">Moka. <span>ETH　/　DEMO</span></div>
          <small>{t("模拟钱包 · 无真实资金","Simulation · No real funds")}</small>
          <h3>{steps[step][0]}</h3>
          {step === 0 && <>
            <p>{t("可用余额","Available")}　{eth(balance)}</p>
            {people.map(([label, addr], n) => <button key={label} aria-pressed={n===person} onClick={()=>select(n)}><b>{label} · Ethereum</b><code>{addr}</code></button>)}
          </>}
          {step > 0 && step < 6 && <>
            <b>{name} · Ethereum</b><code>{address}</code>
            {step === 1 && <>
              <label>{t("转账金额","Amount")} · ETH<input inputMode="decimal" value={amount} onChange={e=>enter(e.target.value.trim())} aria-invalid={!!error}/></label>
              <button className="wd-max" onClick={()=>enter(String((balance-fee)/10000))}>{t("最大可转","Max")}　{eth(balance-fee)}</button>
              {error && <p role="alert">{error}</p>}
            </>}
            <dl>
              {step===1 && <><dt>{t("余额","Balance")}</dt><dd>{eth(balance)}</dd></>}
              <dt>{t("收款金额","Recipient gets")}</dt><dd>{error ? "—" : eth(units)}</dd>
              <dt>{t("模拟手续费","Demo fee")}</dt><dd>{eth(fee)}</dd>
              <dt>{t("总支出","Total debit")}</dt><dd>{error ? "—" : eth(units+fee)}</dd>
              {step===5 && <><dt>{t("剩余余额","Remaining")}</dt><dd>{eth(balance-units-fee)}</dd></>}
            </dl>
          </>}
          {step === 2 && declined && <p role="status">{t("已拒签，未发送。金额和收款人已保留。","Declined. Nothing sent. Your draft is saved.")}</p>}
          {step === 4 && <p role="status">{delayed ? t("确认延迟，请稍后再查。无需再次发送。","Still pending. Check again without resending.") : t("已提交，等待网络确认。","Submitted. Waiting for confirmation.")}</p>}
          {step >= 4 && <code>ID　MOKA-DEMO-001</code>}
          {step === 6 && <button onClick={()=>go(5)}>{name} · {eth(units)}<br/>{t("已确认 · 查看回执","Confirmed · View receipt")} →</button>}
          <div className="wd-actions">
            {step < 6 && <button className="wd-next" disabled={step===1 && !!error} onClick={()=>{
              decline(false);
              if(step===4 && !delayed) delay(true); else go(step+1);
            }}>{[t("填写金额","Enter amount"),t("核对转账","Review"),t("前往签名","Continue to signing"),t("模拟签名并提交","Simulate and submit"),t("查询进度","Check status"),t("查看交易记录","View activity")][step]}<ArrowRight size={16}/></button>}
            {(step===1 || step===2) && <button onClick={()=>{decline(false);go(step-1)}}>{t("返回修改","Back to edit")}</button>}
            {step===3 && <button onClick={()=>{decline(true);go(2)}}>{t("拒绝签名","Decline signature")}</button>}
            {step===6 && <button onClick={reset}>{t("重新体验","Start over")}</button>}
          </div>
        </div>
      </div>
    </section>
  );
}
