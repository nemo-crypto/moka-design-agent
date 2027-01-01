"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

const items = [
  ["", "首页", "Home"],
  ["work", "作品集", "Portfolio", "portfolio-link"],
  ["design-tools", "设计工具", "Tools"],
  ["libraries", "资源库", "Libraries"],
  ["ai-workflow", "AI 工作流", "AI Workflow", "workflow-link"],
  ["vibe-coding", "Vibe Coding", "Vibe Coding", "vibe-link"],
];

export function Navigation({ en }: { en: boolean }) {
  const home = en ? "/en" : "/zh";
  const current = usePathname().split("/")[2] ?? "";
  const nav = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const menu = nav.current!;
    const star = menu.querySelector<HTMLElement>(".nav-star")!;
    const active = () => menu.querySelector<HTMLAnchorElement>("[aria-current]");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let target: HTMLAnchorElement | null = null;
    let flight: Animation | undefined;

    function place(link: HTMLAnchorElement | null, animate = true) {
      if (animate && target === link) return;
      const start = star.getBoundingClientRect();
      const previous = target;
      target = link;
      flight?.cancel();
      star.hidden = !link;
      if (!link) return;
      const x = link.offsetLeft + link.offsetWidth / 2;
      const y = link.offsetTop + link.offsetHeight / 2 + Math.min(17, link.offsetHeight / 2 + 6);
      star.style.left = x + "px";
      star.style.top = y + "px";
      star.style.width = Math.min(84, link.offsetWidth + 10) + "px";
      if (!animate || reduce.matches) return;

      // 从上一帧的实际位置接续，快速扫过多项时保持连贯。
      const end = star.getBoundingClientRect();
      const dx = start.left + start.width / 2 - end.left - end.width / 2;
      const slide = previous && Math.abs(start.top - end.top) < 3;
      flight = star.animate([
        { transform: slide ? `translateX(${dx}px)` : "scale(.2)", opacity: slide ? 1 : 0 },
        { transform: `translateX(${slide ? dx * .38 : 0}px) scale(1.42,.74)`, offset: .26 },
        { transform: `translateX(${slide ? -Math.sign(dx) * 3 : 0}px) scale(.92,1.12)`, opacity: 1, offset: .7 },
        { transform: "none", opacity: 1 },
      ], { duration: 420, easing: "cubic-bezier(.22,.65,.3,1)" });
    }

    const focus = () => menu.querySelector<HTMLAnchorElement>("a:focus-visible");
    const restore = () => place(focus() || active());
    const sync = () => place(focus() || menu.querySelector<HTMLAnchorElement>("a:hover") || active());
    const blur = (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && menu.contains(event.relatedTarget)) return;
      sync();
    };
    const preview = (event: PointerEvent) => {
      if (event.pointerType !== "touch" && event.target instanceof HTMLAnchorElement)
        place(event.target);
    };
    // 路由切换只更新目标，不打断同一链接上正在进行的滑动。
    const route = new MutationObserver(sync);
    route.observe(menu, { subtree: true, attributeFilter: ["aria-current"] });
    const resize = new ResizeObserver(() => place(target, false));
    menu.querySelectorAll("a").forEach(link => resize.observe(link));
    resize.observe(menu);
    menu.addEventListener("pointerover", preview);
    menu.addEventListener("pointerleave", restore);
    menu.addEventListener("focusin", sync);
    menu.addEventListener("focusout", blur);
    place(active(), false);
    return () => {
      route.disconnect();
      resize.disconnect();
      flight?.cancel();
      menu.removeEventListener("pointerover", preview);
      menu.removeEventListener("pointerleave", restore);
      menu.removeEventListener("focusin", sync);
      menu.removeEventListener("focusout", blur);
    };
  }, []);

  return (
    <nav ref={nav} aria-label={en ? "Main" : "主导航"}>
      {items.map(([slug, zh, english, className]) => (
        <Link key={slug} className={className} href={slug ? `${home}/${slug}` : home}
          aria-current={current === slug ? "page" : undefined}>
          {en ? english : zh}
        </Link>
      ))}
      <span className="nav-star" hidden aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
          <path d="M6 0Q6.6 5.4 12 6Q6.6 6.6 6 12Q5.4 6.6 0 6Q5.4 5.4 6 0" />
        </svg>
      </span>
    </nav>
  );
}
