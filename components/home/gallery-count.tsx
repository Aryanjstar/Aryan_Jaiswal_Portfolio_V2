"use client";

import { useEffect, useState } from "react";

/**
 * Phone-only position readout under a swipe gallery (`.m-gallery`, D-58): "2 / 6" plus a bar per card.
 * Decorative (the cards themselves are in the tab order), so it is hidden from assistive tech.
 */
export function GalleryCount({ target, total }: { target: string; total: number }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const el = document.getElementById(target);
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const first = el.firstElementChild as HTMLElement | null;
        if (!first) return;
        const step = first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
        const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
        setAt(end ? total - 1 : Math.min(total - 1, Math.round(el.scrollLeft / step)));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [target, total]);

  return (
    <div aria-hidden className="m-count">
      <span className="flex flex-1 gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={i === at ? "is-on" : undefined} />
        ))}
      </span>
      <span className="mono text-[13px] text-muted">
        {at + 1} / {total}
      </span>
    </div>
  );
}
