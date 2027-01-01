import { SkillMap } from "./skill-map";
import {
  Check,
  ReceiptText,
  ArrowUpRight,
  ScanLine,
  Wallet,
  MousePointer2,
  RotateCcw,
  Search,
  Fingerprint,
  Clock3,
  CircleX,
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

const notes = [
  [
    ["转账前核对 4 项信息", "Check 4 details before sending"],
    ["Base  ·  0x71…8a42", "Base  ·  0x71…8a42"],
    ["含手续费共 128.01 USDC", "Total incl. fee · 128.01 USDC"],
  ],
  [
    ["等待钱包授权", "Awaiting wallet approval"],
    ["未发送 · 可修改后重试", "Not sent · Edit and retry"],
    ["已提交 · 查询记录 #MK-042", "Submitted · Track #MK-042"],
  ],
  [
    ["先确定信息层级", "Set the visual hierarchy"],
    ["长地址完整换行", "Wrap the full address"],
    ["核对总额后再确认", "Check the total before sending"],
  ],
  [
    ["防止重复提交", "Duplicate submission blocked"],
    ["#MK-042 · 等待网络回执", "#MK-042 · Awaiting receipt"],
    ["已到账 · 可在交易记录中查看", "Received · Saved to activity"],
  ],
  [
    ["01 / 03 · 窄屏换行", "01 / 03 · Text wrapping"],
    ["02 / 03 · 键盘操作", "02 / 03 · Keyboard access"],
    ["03 / 03 · 跨端一致性", "03 / 03 · Device consistency"],
  ],
];

// 节点边界对应 300 高的视图，连线只占用行间空隙。
function BranchLines({ beat }: { beat: number }) {
  return (
    <svg viewBox="0 0 460 300" fill="none">
      <path d="M230 75V93" />
      {[110.4, 349.6].map((x, i) => {
        const side = i === 0 ? -1 : 1;
        const upper = `M230 93 Q230 109 ${230 + 16 * side} 109 H${x - 16 * side} Q${x} 109 ${x} 125 V138`;
        const lower = `M${x} 186V222`;
        return (
          <g key={x} className={beat === i + 1 ? "selected-path" : ""}>
            <path d={upper} />
            <path d={lower} />
            <path className="signal" pathLength="100" d={upper} />
            <polyline points={`${x - 5},208 ${x},213 ${x + 5},208`} />
            <path className="signal continuation" pathLength="100" d={lower} />
          </g>
        );
      })}
    </svg>
  );
}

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

function LightField() {
  return (
    <svg
      className="light-field"
      viewBox="0 0 600 360"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="moka-wave">
          <stop stopColor="#8cfaff" />
          <stop offset=".42" stopColor="#c8a7ff" />
          <stop offset="1" stopColor="#efbfff" />
        </linearGradient>
      </defs>
      <g stroke="url(#moka-wave)" strokeWidth=".85">
        {Array.from({ length: 20 }, (_, i) => (
          <path
            key={i}
            d={`M-40 ${100 + i * 7} C 160 ${410 - i * 11} 350 ${45 + i * 13} 650 ${165 - i * 7}`}
          />
        ))}
      </g>
    </svg>
  );
}

function Review({ en, beat }: { en: boolean; beat: number }) {
  const labels = en
    ? ["Mobile", "Keyboard", "Desktop"]
    : ["移动端布局", "键盘焦点", "桌面端布局"];
  return (
    <div className="review">
      <div className="review-title">
        <ScanLine />
        <b>{en ? "UI review" : "设计验收"}</b>
        <small>0{beat + 1} / 03</small>
      </div>
      <div className="review-track">
        <i style={{ transform: "scaleX(" + (beat + 1) / 3 + ")" }} />
      </div>
      {[Smartphone, Keyboard, Monitor].map((Icon, i) => (
        <span
          key={i}
          className={beat >= i ? "checked" : ""}
          data-current={beat === i}
        >
          <Icon />
          <b>{labels[i]}</b>
          <i className="review-status">
            <Check />
          </i>
        </span>
      ))}
    </div>
  );
}

export function Storyboard({
  beat,
  choose,
  index,
  en,
  toolsOpen,
  setToolsOpen,
  boardRef,
}: {
  beat: number;
  choose: (next: number) => void;
  index: number;
  en: boolean;
  toolsOpen: boolean;
  setToolsOpen: (open: boolean) => void;
  boardRef: React.Ref<HTMLDivElement>;
}) {
  const labels = en
    ? ["Recipient", "Network", "Amount", "Fee"]
    : ["收款人", "转账网络", "转账金额", "手续费"];
  const values = ["0x71…8a42", "Base", "128 USDC", "0.01 USDC"];
  const submitting = index === 3 && beat === 0;
  const confirmed = index === 3 && beat === 2;
  const pending = index === 3 && beat === 1;
  const fields = [UserRound, Globe, Wallet, Coins];
  const reading = (i: number) => index === 0 && beat === 1 + Math.floor(i / 2);
  return (
    <div className="board" ref={boardRef} data-phase={index} data-beat={beat}>
      <div className="phase-light" />
      <LightField />
      <div
        className="board-views"
        role="group"
        aria-label={en ? "View" : "演示视图"}
      >
        <button aria-pressed={!toolsOpen} onClick={() => setToolsOpen(false)}>
          {en ? "Transfer" : "模拟转账"}
        </button>
        <button aria-pressed={toolsOpen} onClick={() => setToolsOpen(true)}>
          {en ? "AI tools" : "AI 工具"}
        </button>
      </div>
      <div className="board-count">0{index + 1}　/　05</div>
      {toolsOpen ? (
        <SkillMap en={en} initial={index < 2 ? 0 : index < 4 ? 1 : 2} />
      ) : (
        <>
          <div className="scene" aria-hidden="true" data-scene={index}>
            <div className="brief">
              <svg viewBox="0 0 460 300" fill="none">
                {fields.map((_, i) => {
                  const d = `M103 150 C210 150 175 ${45 + i * 70} 247 ${45 + i * 70}`;
                  return (
                    <g key={i} className={reading(i) ? "reading" : ""}>
                      <path d={d} />
                      <path
                        d={d}
                        pathLength="100"
                        className="signal"
                        style={{ animationDelay: (i % 2) * 160 + "ms" }}
                      />
                    </g>
                  );
                })}
              </svg>
              <Core />
              <b className="intent">{en ? "Send" : "转账"}</b>
              {fields.map((Icon, i) => (
                <span
                  className={reading(i) ? "lit" : ""}
                  key={i}
                  style={{
                    top: (18 + i * 70) / 3 + "%",
                    transitionDelay: reading(i)
                      ? 360 + (i % 2) * 160 + "ms"
                      : "0ms",
                  }}
                >
                  <Icon />
                  <b>{labels[i]}</b>
                  <em>{values[i]}</em>
                </span>
              ))}
            </div>
            <div className="branch">
              <BranchLines beat={index === 1 ? beat : 0} />
              <strong>
                <Fingerprint />
                {en ? "Sign" : "请求签名"}
              </strong>
              <span>
                <CircleX />
                {en ? "Rejected" : "已拒签"}
              </span>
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
              <i className="wire-guides" />
              <strong
                key={confirmed ? "receipt" : pending ? "pending" : "send"}
              >
                {confirmed ? (
                  <ReceiptText />
                ) : pending ? (
                  <Clock3 />
                ) : (
                  <ArrowUpRight />
                )}
                {confirmed
                  ? en
                    ? "Transfer receipt"
                    : "转账回执"
                  : pending
                    ? en
                      ? "In transit"
                      : "转账处理中"
                    : en
                      ? "Send"
                      : "转账确认"}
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
              <span
                className={
                  confirmed
                    ? "received"
                    : pending
                      ? "waiting"
                      : submitting
                        ? "submitting"
                        : ""
                }
              >
                <em key={index === 3 ? beat : "idle"}>
                  {pending ? (
                    <>
                      <i />
                      {en ? "Confirming" : "等待确认"}
                    </>
                  ) : confirmed ? (
                    <>
                      <Check />
                      {en ? "Received" : "已到账"} <small>#MK-042</small>
                    </>
                  ) : submitting ? (
                    en ? (
                      "Submitting"
                    ) : (
                      "提交中"
                    )
                  ) : en ? (
                    "Confirm"
                  ) : (
                    "确认转账"
                  )}
                </em>
              </span>
              {submitting && (
                <MousePointer2 className="tap-pointer" fill="white" />
              )}
            </div>
            <Review en={en} beat={beat} />
          </div>
          <div className="board-footer">
            <div className="transfer-note" key={index * 3 + beat}>
              {notes[index][beat][en ? 1 : 0]}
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
        </>
      )}
    </div>
  );
}
