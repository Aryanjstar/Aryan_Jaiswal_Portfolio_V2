"use client";

import { type ReactNode, useState } from "react";

import { cn } from "@/lib/cn";

/**
 * Phone-only "Show more" (D-58). The server HTML holds every item; on phones (with JS) CSS hides the ones
 * marked `data-more-extra` until this opens. Desktop and JS-off always show everything, and role-matched
 * items (`.lens-match`) are never hidden, so `count` should leave them out.
 */
export function ShowMore({ count, children, className }: { count: number; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div data-more="" data-open={open || undefined} className={className}>
      {children}
      {count > 0 && (
        <button type="button" className="more-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? "Show less" : `Show ${count} more`}
          <span aria-hidden className={cn("chev", open ? "-rotate-90" : "rotate-90")}>
            ›
          </span>
        </button>
      )}
    </div>
  );
}

/** A heading that is plain text on desktop and a disclosure button on phones (tech-spec groups). */
export function MoreGroup({ title, count, defaultOpen = false, children }: { title: string; count: number; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div data-more="" data-open={open || undefined} className="reveal grid gap-3 py-6 md:grid-cols-[220px_1fr] md:gap-10 md:py-8 max-md:py-0">
      <dt className="text-[17px] font-semibold md:text-[19px]">
        <span className="more-title">{title}</span>
        <button type="button" className="more-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span>{title}</span>
          <span className="ml-auto text-[15px] font-normal text-muted">{count}</span>
          <span aria-hidden className={cn("chev text-muted", open ? "-rotate-90" : "rotate-90")}>
            ›
          </span>
        </button>
      </dt>
      <dd data-more-extra="" className="max-md:pb-5">
        {children}
      </dd>
    </div>
  );
}
