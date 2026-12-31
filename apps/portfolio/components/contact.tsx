"use client";

import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { useRef, useState } from "react";
import { contact } from "../app/data";
import "./contact.css";

export function Contact({ en }: { en: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [result, setResult] = useState("");
  const title = en ? "Get in touch" : "联系我";
  const channels = [
    { label: en ? "WeChat" : "微信号", value: contact.wechat },
    { label: en ? "Email" : "邮箱", value: contact.email },
  ];

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setResult(value);
    } catch {
      setResult("error");
    }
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
                onClick={() => copy(value)}
              >
                {result === value ? <Check size={18} /> : <Copy size={18} />}
              </button>
            </div>
          ))}
          <p role="status">
            {result === "error"
              ? en
                ? "Select the text to copy it manually."
                : "复制失败，请选中文本手动复制"
              : result && (en ? "Copied " + result : "已复制 " + result)}
          </p>
        </div>
      </dialog>
    </>
  );
}
