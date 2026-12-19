"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";

const GlobeCanvas = lazy(() => import("./globe-canvas"));

/** Reserves the globe's square (no layout shift) and loads the canvas only when it is about to scroll into view. */
export function Globe({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="mx-auto aspect-square w-full max-w-[360px] md:max-w-[420px] lg:-mt-[min(4cqw,20.8px)] lg:max-w-[520px]">
      {near && (
        <Suspense fallback={null}>
          <GlobeCanvas label={label} />
        </Suspense>
      )}
    </div>
  );
}
