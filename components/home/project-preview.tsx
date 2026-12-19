"use client";

import { type ReactNode, useRef, useState } from "react";

import { cn } from "@/lib/cn";

export type Preview = { slug: string; name: string; line: string; shot?: string; repo: string; stack: string[] };

/**
 * The cursor-following preview card for the project list (I11). The rows are server-rendered children; one set of
 * delegated listeners finds the row under the pointer (or keyboard focus) by `data-slug`. Fine pointers only.
 */
export function ProjectPreview({ items, children }: { items: Preview[]; children: ReactNode }) {
  const [hover, setHover] = useState<Preview | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });

  const place = (x: number, y: number) => {
    const p = pos.current;
    p.x = p.tx = x;
    p.y = p.ty = y;
    if (card.current) card.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const rowOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>("li[data-slug]") : null);
  const itemOf = (row: HTMLElement) => items.find((i) => i.slug === row.dataset.slug) ?? null;

  function onMove(e: React.PointerEvent) {
    if (e.pointerType !== "mouse") return;
    const p = pos.current;
    p.tx = e.clientX + 24;
    p.ty = e.clientY - 80;
    if (!p.raf) {
      const tick = () => {
        p.x += (p.tx - p.x) * 0.2;
        p.y += (p.ty - p.y) * 0.2;
        if (card.current) card.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
        p.raf = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.5 ? requestAnimationFrame(tick) : 0;
      };
      p.raf = requestAnimationFrame(tick);
    }
  }

  return (
    <div
      className="relative"
      onPointerMove={onMove}
      onPointerOver={(e) => {
        if (e.pointerType !== "mouse") return;
        const row = rowOf(e.target);
        if (!row) return;
        const next = itemOf(row);
        if (next === hover) return;
        // Place the card at the pointer before showing it (a row can scroll under a still mouse).
        if (!hover) place(e.clientX + 24, e.clientY - 80);
        setHover(next);
      }}
      onPointerLeave={() => setHover(null)}
      onFocus={(e) => {
        // Keyboard: dock the preview beside the focused row (I11) instead of following a cursor.
        const row = rowOf(e.target);
        if (!row || !(e.target as HTMLElement).matches(":focus-visible")) return;
        const r = row.getBoundingClientRect();
        place(Math.min(window.innerWidth - 324, r.right + 16), r.top);
        setHover(itemOf(row));
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHover(null);
      }}
    >
      {children}

      <div
        ref={card}
        aria-hidden
        className={cn("preview-card pointer-events-none fixed left-0 top-0 z-40 hidden w-[300px] lg:block", hover ? "is-on" : "")}
      >
        {hover && (
          <div className="overflow-hidden rounded-[18px] border border-hairline bg-bg shadow-[var(--shadow-float)]">
            {hover.shot ? (
              // Plain <img>: a decorative 300px preview; next/image would add its client runtime to the homepage bundle.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/shots/${hover.shot}.webp`} alt="" width={1600} height={1000} loading="lazy" decoding="async" className="block h-auto w-full" />
            ) : (
              // No screenshot or demo frame: a designed card with the name, the one-liner and the repo.
              <div className="preview-fallback flex aspect-[16/10] flex-col justify-between p-5">
                <span className="mono text-[11px] text-muted">{hover.repo}</span>
                <div>
                  <p className="text-[22px] font-semibold tracking-[-0.02em]">{hover.name}</p>
                  <p className="mt-1 line-clamp-3 text-[13px] leading-snug text-ink-2">{hover.line}</p>
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 p-3">
              {hover.stack.map((s) => (
                <span key={s} className="tag">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
