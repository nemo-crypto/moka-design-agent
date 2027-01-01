import {
  Check,
  ArrowUpRight,
  ScanLine,
  Wallet,
  MousePointer2,
  RotateCcw,
  Search,
  Fingerprint,
  Clock3,
  UserRound,
  Globe,
  Coins,
  Smartphone,
  Keyboard,
  Monitor,
} from "lucide-react";

const cues = [
  [
    ["识别任务", "读入字段", "核对费用"],
    ["Intent", "Fields", "Fees"],
  ],
  [
    ["请求签名", "拒签重试", "查询进度"],
    ["Sign", "Retry", "Track"],
  ],
  [
    ["线框布局", "填入数据", "视觉定稿"],
    ["Wireframe", "Data", "Styling"],
  ],
  [
    ["点击提交", "等待确认", "模拟到账"],
    ["Submit", "Pending", "Receipt"],
  ],
  [
    ["移动端", "键盘焦点", "桌面端"],
    ["Mobile", "Focus", "Desktop"],
  ],
];

function Core() {
  return (
    <strong>
      <svg viewBox="-80 -80 160 160" aria-hidden="true">
        <g>
          {Array.from({ length: 24 }, (_, i) => (
            <ellipse
              key={i}
              rx="65"
              ry="31"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.1"
              transform={`rotate(${i * 7.5}) translate(9 0)`}
            />
          ))}
        </g>
        <path
          fill="white"
          d="M0 -23Q3 -3 23 0Q3 3 0 23Q-3 3 -23 0Q-3 -3 0 -23"
        />
      </svg>
    </strong>
  );
}

export function Storyboard({
  beat,
  choose,
  index,
  en,
  boardRef,
}: {
  beat: number;
  choose: (next: number) => void;
  index: number;
  en: boolean;
  boardRef: React.Ref<HTMLDivElement>;
}) {
  const labels = en
    ? ["Recipient", "Network", "Amount", "Fee"]
    : ["收款人", "转账网络", "转账金额", "手续费"];
  const values = ["0x71…8a42", "Base", "128 USDC", "0.01 USDC"];
  const confirmed = index === 3 && beat === 2;
  const pending = index === 3 && beat === 1;
  const fields = [UserRound, Globe, Wallet, Coins];
  return (
    <div className="board" ref={boardRef} data-phase={index} data-beat={beat}>
      <div className="phase-light" />
      <div className="board-id">MOKA　/　{en ? "SIMULATION" : "模拟转账"}</div>
      <div className="board-count">0{index + 1}　/　05</div>
      <div className="scene" aria-hidden="true" data-scene={index}>
        <div className="brief">
          <svg viewBox="0 0 460 300" fill="none">
            {fields.map((_, i) => {
              const d = `M103 150 C210 150 175 ${45 + i * 70} 247 ${45 + i * 70}`;
              return (
                <g key={i}>
                  <path d={d} />
                  <path
                    d={d}
                    pathLength="100"
                    className="signal"
                    style={{ animationDelay: i * -0.43 + "s" }}
                  />
                </g>
              );
            })}
          </svg>
          <Core />
          <b className="intent">{en ? "Send" : "转账"}</b>
          {fields.map((Icon, i) => (
            <span
              className={
                (beat === 1 && i < 2) || (beat === 2 && i > 1) ? "lit" : ""
              }
              key={i}
              style={{
                top: (18 + i * 70) / 3 + "%",
                transitionDelay: i * 65 + "ms",
              }}
            >
              <Icon />
              <b>{labels[i]}</b>
              <em>{values[i]}</em>
            </span>
          ))}
        </div>
        <div className="branch">
          <svg viewBox="0 0 460 300" fill="none">
            {[
              "M230 73V96Q230 112 214 112H127Q111 112 111 128V245",
              "M230 73V96Q230 112 246 112H333Q349 112 349 128V245",
            ].map((d, i) => (
              <g key={d}>
                <path d={d} />
                {i + 1 === beat && (
                  <path className="signal" pathLength="100" d={d} />
                )}
              </g>
            ))}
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
          <span>
            <RotateCcw />
            {en ? "Retry" : "重新签名"}
          </span>
          <span>
            <Search />
            {en ? "Track status" : "查询进度"}
          </span>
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
          <span className={confirmed ? "received" : pending ? "waiting" : ""}>
            {pending ? (
              <>
                <i />
                {en ? "Confirming" : "等待确认"}
              </>
            ) : confirmed ? (
              <>
                <Check />
                {en ? "Received" : "已到账"}
              </>
            ) : en ? (
              "Confirm"
            ) : (
              "确认转账"
            )}
          </span>
          {index === 3 && beat === 0 && (
            <MousePointer2 className="tap-pointer" fill="white" />
          )}
          {confirmed && (
            <div className="burst">
              {Array.from({ length: 12 }, (_, i) => (
                <i key={i} style={{ rotate: i * 30 + "deg" }} />
              ))}
            </div>
          )}
        </div>
        <div className="review">
          <ScanLine />
          {[Smartphone, Keyboard, Monitor].map((Icon, i) => (
            <span key={i} className={beat >= i ? "checked" : ""}>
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
      <div
        className="cue-strip"
        role="group"
        aria-label={en ? "Scene details" : "分步演示"}
      >
        {cues[index][en ? 1 : 0].map((name, i) => (
          <button
            key={i}
            aria-pressed={i === beat}
            onClick={() => choose(index * 3 + i)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
