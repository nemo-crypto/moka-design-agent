"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ListTree, X, ArrowUp } from "lucide-react";

type Target = { id: string; title: string };
type Chapter = Target & { children: Target[] };

export function WorkMenu({ en }: { en: boolean }) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [active, setActive] = useState("");
  const [project, setProject] = useState("");
  const [expanded, setExpanded] = useState("");
  const [accordion, setAccordion] = useState(false);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const label = en ? "Project index" : "作品目录";
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".portfolio-index .consumer-study",
      ),
    );
    const targets: { node: HTMLElement; parent: string }[] = [];
    setChapters(
      sections.map((section) => {
        targets.push({ node: section, parent: section.id });
        const children = Array.from(
          section.querySelectorAll<HTMLElement>(
            ":scope > .flow-group[id], :scope > .tb-spot[id], :scope > .tb-intro[id]",
          ),
          (node) => {
            targets.push({ node, parent: section.id });
            const title = node
              .querySelector("h3")!
              .cloneNode(true) as HTMLElement;
            title.querySelector("small")?.remove();
            return { id: node.id, title: title.textContent.trim() };
          },
        );
        return {
          id: section.id,
          title: section.querySelector("h2")!.textContent.split(" · ")[0],
          children,
        };
      }),
    );
    let frame = 0;
    function sync() {
      frame = 0;
      const target = targets.findLast(
        ({ node }) =>
          node.getBoundingClientRect().top <= Math.min(160, innerHeight * 0.28),
      );
      setActive(target?.node.id ?? "");
      setProject(target?.parent ?? "");
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync);
    }
    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [en]);
  useEffect(() => {
    if (!open) return;
    function close(e: Event) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", escape);
    root.current
      ?.querySelector('[aria-current="location"]')
      ?.scrollIntoView({ block: "center", behavior: "instant" });
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <div className="work-index" ref={root}>
      <button
        className="index-toggle"
        ref={trigger}
        aria-label={label}
        aria-expanded={open}
        aria-controls="work-tree"
        onClick={() => {
          if (!open) {
            setAccordion(false);
            setExpanded(project);
          }
          setOpen(!open);
        }}
      >
        <span className="index-icon" aria-hidden="true">
          <ListTree size={20} />
          <X size={20} />
        </span>
        <span>{en ? "Index" : "目录"}</span>
      </button>
      <nav
        id="work-tree"
        data-accordion={accordion || undefined}
        inert={!open}
        aria-label={label}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) setOpen(false);
        }}
      >
        <a className="index-top" href="#work-top">
          {label}
          <ArrowUp size={16} />
        </a>
        {chapters.map(({ id, title, children }, i) => (
          <div key={id} className="index-item" data-current={id === project}>
            <div className="index-row">
              <a
                href={"#" + id}
                aria-current={id === active ? "location" : undefined}
              >
                <small>{String(i + 1).padStart(2, "0")}</small>
                {title}
              </a>
              <button
                aria-expanded={expanded === id}
                aria-label={title}
                aria-controls={"sub-" + id}
                onClick={() => {
                  setAccordion(true);
                  setExpanded(expanded === id ? "" : id);
                }}
              >
                <ChevronDown size={16} />
              </button>
            </div>
            <div
              className="index-children"
              id={"sub-" + id}
              inert={expanded !== id}
            >
              <ol>
                {children.map((child) => (
                  <li key={child.id}>
                    <a
                      href={"#" + child.id}
                      aria-current={
                        active === child.id ? "location" : undefined
                      }
                    >
                      {child.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}
