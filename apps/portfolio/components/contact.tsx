"use client";

import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { contact } from "../app/data";
import "./contact.css";

export function Contact({ en }: { en: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [result, setResult] = useState("");
  const stack = useRef<HTMLDivElement>(null);
  const notices = useRef<{
    push(key: string, kind: "success" | "error", text: string): void;
    clear(): void;
    refresh(): void;
  } | null>(null);
  const sequence = useRef(0);

  useEffect(() => {
    // 动效库在浏览器中注册 MokaFeedback。
    require("../../../motion-studio/feedback.js");
    const feedback = (
      window as Window & {
        MokaFeedback?: {
          notifications(
            stack: HTMLElement,
            update: (count: number) => void,
            announce: (message: string) => void,
            options: object,
          ): NonNullable<typeof notices.current>;
        };
      }
    ).MokaFeedback!;
    const host = stack.current!;
    const queue = feedback.notifications(
      host,
      (count) => {
        if (!count) setResult("");
      },
      () => {},
      {
        closeLabel: en ? "Dismiss notification" : "关闭通知",
        duration: { success: 3000, error: 5000 },
        exitHost: host.parentElement,
      },
    );
    notices.current = queue;
    document.addEventListener("visibilitychange", queue.refresh);
    return () => {
      document.removeEventListener("visibilitychange", queue.refresh);
      notices.current = null;
      queue.clear();
    };
  }, [en]);

  const title = en ? "Get in touch" : "联系我";
  const channels = [
    { label: en ? "WeChat ID" : "微信号", value: contact.wechat },
    { label: en ? "Email" : "邮箱", value: contact.email },
  ];

  async function copy(value: string, label: string) {
    const id = ++sequence.current;
    let success = true;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      success = false;
    }
    if (id !== sequence.current || !dialog.current?.open) return;
    const message = success
      ? en
        ? label + " copied"
        : label + "已复制"
      : en
        ? "Copy failed. Select the text to copy manually."
        : "复制失败，请选中文本手动复制";
    notices.current?.clear();
    notices.current?.push(value, success ? "success" : "error", message);
    setResult(success ? value : "");
  }

  return (
    <>
      <button
        className="contact"
        aria-haspopup="dialog"
        onClick={() => {
          setResult("");
          dialog.current?.showModal();
        }}
      >
        {title} <ArrowUpRight size={17} />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="contact-title"
        className="contact-card"
        onClose={() => {
          sequence.current++;
          notices.current?.clear();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="contact-content">
          <button
            className="contact-close"
            aria-label={en ? "Close" : "关闭"}
            onClick={() => dialog.current?.close()}
          >
            <X size={19} />
          </button>
          <div className="contact-art" aria-hidden="true" />
          <span className="eyebrow">MOKA / CONTACT</span>
          <h2 id="contact-title">{title}</h2>
          {channels.map(({ label, value }) => (
            <div key={value} className="contact-channel">
              <div>
                <small>{label}</small>
                {value === contact.email ? (
                  <a href={`mailto:${value}`}>{value}</a>
                ) : (
                  <span>{value}</span>
                )}
              </div>
              <button
                aria-label={en ? "Copy " + label : "复制" + label}
                onClick={() => copy(value, label)}
              >
                {result === value ? <Check size={18} /> : <Copy size={18} />}
              </button>
            </div>
          ))}
        </div>
        <div className="contact-notices">
          <div ref={stack} tabIndex={-1} role="status" aria-atomic="true" />
        </div>
      </dialog>
    </>
  );
}

export function CopyEmail({ en }: { en: boolean }) {
  const [copied, setCopied] = useState<boolean | null>(null);
  const label = en ? "Copy email address" : "复制邮箱";
  useEffect(() => {
    if (copied === null) return;
    const timer = setTimeout(() => setCopied(null), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        data-copied={copied}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(contact.email);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? <Check size={17} /> : <Copy size={17} />}
      </button>
      <span role="status">
        {copied === null ? "" : copied
          ? en ? "Email copied" : "邮箱已复制"
          : en ? "Select the address to copy it." : "请选中邮箱地址手动复制"}
      </span>
    </>
  );
}
