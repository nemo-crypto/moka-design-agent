"use client";

import { usePathname } from "next/navigation";

export function Atmosphere() {
  const route = usePathname().split("/").slice(2).join("/") || "home";
  return (
    <div className="site-sky" data-scene={route} aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}
