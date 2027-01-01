import {
  Check,
  ArrowUpRight,
  ScanLine,
  Wallet,
  Sparkles,
  Fingerprint,
  Clock3,
  UserRound,
  Globe,
  Coins,
  Smartphone,
  Keyboard,
  Monitor,
} from "lucide-react";

export function Storyboard({
  index,
  en,
  boardRef,
}: {
  index: number;
  en: boolean;
  boardRef: React.Ref<HTMLDivElement>;
}) {
  const labels = en
    ? ["Recipient", "Network", "Amount", "Fee"]
    : ["收款人", "转账网络", "转账金额", "手续费"];
  const fields = [UserRound, Globe, Wallet, Coins];
  return (
    <div className="board" ref={boardRef} data-phase={index} aria-hidden="true">
      <div className="phase-light" />
      <div className="board-id">MOKA　/　WALLET</div>
      <div className="board-count">0{index + 1}　/　05</div>
      <div className="scene" data-scene={index}>
        <div className="brief">
          <svg viewBox="0 0 460 300" fill="none">
            {fields.map((_, i) => (
              <path
                key={i}
                d={`M108 150 C205 150 172 ${45 + i * 70} 258 ${45 + i * 70}`}
              />
            ))}
          </svg>
          <strong>
            <Sparkles />
            {en ? "Send" : "转账"}
          </strong>
          {fields.map((Icon, i) => (
            <span key={i} style={{ top: (21 + i * 70) / 3 + "%" }}>
              <Icon />
              {labels[i]}
            </span>
          ))}
        </div>
        <div className="branch">
          <svg viewBox="0 0 460 300" fill="none">
            <path d="M230 73V96Q230 112 214 112H127Q111 112 111 128V225M230 73V96Q230 112 246 112H333Q349 112 349 128V225" />
          </svg>
          <strong>
            <Fingerprint />
            {en ? "Sign" : "请求签名"}
          </strong>
          <span>{en ? "Rejected" : "已拒签"}</span>
          <span>
            <Clock3 />
            {en ? "Pending" : "等待确认"}
          </span>
          <span>{en ? "Retry" : "重新签名"}</span>
          <span>{en ? "Track status" : "查询进度"}</span>
        </div>
        <div className="flow-wallet">
          <strong>
            <ArrowUpRight /> {en ? "Send" : "转账确认"}
          </strong>
          <b>
            128.00 <em>USDC</em>
          </b>
          {[
            [labels[0], "0x71ab12cd34ef56ab78cd90ef12ab34cd56ef8a42"],
            [labels[1], "Base"],
            [labels[3], "0.01 USDC"],
            [en ? "Total" : "总支出", "128.01 USDC"],
          ].map(([k, v]) => (
            <div key={k}>
              {k}
              <b>{v}</b>
            </div>
          ))}
          <span>
            <i />
            {index === 3
              ? en
                ? "Confirming"
                : "等待确认"
              : en
                ? "Confirm"
                : "确认转账"}
          </span>
        </div>
        <div className="review">
          <ScanLine />
          {[Smartphone, Keyboard, Monitor].map((Icon, i) => (
            <span key={i}>
              <Icon />
              {
                (en
                  ? ["Mobile", "Keyboard", "Desktop"]
                  : ["移动端布局", "键盘焦点", "桌面端布局"])[i]
              }
              <Check />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
