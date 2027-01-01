"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { useRef, useState } from "react";

type Props = {
  en: boolean;
  project: string;
  desktop: boolean;
  mobile: boolean;
  images: string[];
  labels: string[];
};

export function ShotGroup({
  en,
  project,
  desktop,
  mobile,
  images,
  labels,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const text = (zh: string, english: string) => (en ? english : zh);
  const src = (name: string) => "/consumer/" + name + ".png";
  const size = desktop
    ? { width: 1440, height: 920 }
    : { width: 390, height: 844 };
  function select(i: number) {
    setIndex((i + images.length) % images.length);
    setZoom(false);
    stage.current?.scrollTo(0, 0);
  }
  function toggleZoom() {
    setZoom(!zoom);
    requestAnimationFrame(() => {
      const el = stage.current;
      if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    });
  }
  return (
    <>
      <div
        className={mobile ? "consumer-images mobile-shots" : "consumer-images"}
      >
        {images.map((name, i) => (
          <button
            type="button"
            key={name}
            className="case-shot"
            data-shot={name}
            aria-label={text("放大查看", "Enlarge") + " · " + labels[i]}
            onClick={() => {
              select(i);
              setOpen(true);
              dialog.current?.showModal();
            }}
          >
            <Image
              src={src(name)}
              id={
                !mobile && project === "pearl" && i > 0
                  ? "case-" + name
                  : undefined
              }
              alt={labels[i]}
              {...size}
              unoptimized
            />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        className="shot-viewer"
        aria-label={text("项目原图", "Project screenshots")}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") select(index - 1);
          if (e.key === "ArrowRight") select(index + 1);
        }}
      >
        <div className="shot-tools">
          <button
            type="button"
            aria-label={text("上一张", "Previous")}
            onClick={() => select(index - 1)}
          >
            <ArrowLeft />
          </button>
          <b aria-live="polite">
            {index + 1} / {images.length}　{labels[index]}
          </b>
          <button
            type="button"
            aria-label={text("下一张", "Next")}
            onClick={() => select(index + 1)}
          >
            <ArrowRight />
          </button>
          <button
            type="button"
            aria-label={
              zoom ? text("适应窗口", "Fit") : text("放大", "Zoom in")
            }
            onClick={toggleZoom}
          >
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
          <button
            type="button"
            aria-label={text("关闭", "Close")}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <div
          ref={stage}
          className="shot-stage"
          data-zoom={zoom}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          {open && (
            <Image
              src={src(images[index])}
              alt={labels[index]}
              {...size}
              unoptimized
              onClick={toggleZoom}
            />
          )}
        </div>
      </dialog>
    </>
  );
}
