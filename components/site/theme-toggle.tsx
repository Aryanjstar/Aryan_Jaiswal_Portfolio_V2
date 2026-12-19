"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

/** Sun/moon toggle; switching runs the symbiote sweep from the button (F7, I15). Instant with reduced motion. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- standard next-themes hydration guard
  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";
  const next = isDark ? "light" : "dark";

  // The symbiote sweep (vishalx0707/symbiote, MIT) is fetched on first intent, so first-load JS is unchanged.
  const load = () => import("./symbiote");
  const running = useRef<{ flip: (dark: boolean) => void; dark: boolean } | null>(null);

  async function toggle() {
    // A second click mid-sweep reverses it.
    if (running.current) {
      running.current.dark = !running.current.dark;
      running.current.flip(running.current.dark);
      return;
    }
    // Read the theme the page is showing now, not React state: a tap that lands while the page is still hydrating
    // runs before `mounted` is true, and the state would say "light" on a dark page (a dark → dark sweep).
    const toDark = document.documentElement.dataset.theme !== "dark";
    const next = toDark ? "dark" : "light";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const btn = ref.current;
    if (reduce || !btn) {
      setTheme(next);
      return;
    }
    try {
      const { sweep } = await load();
      const ctl = sweep(btn, toDark, (dark) => {
        running.current = null;
        setTheme(dark ? "dark" : "light");
      });
      if (ctl) running.current = { ...ctl, dark: toDark };
      else setTheme(next);
    } catch {
      setTheme(next);
    }
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={toggle}
      onPointerEnter={() => void load()}
      onFocus={() => void load()}
      onTouchStart={() => void load()}
      className="icon-btn group"
      aria-label={mounted ? `Switch to ${next} theme (current: ${resolvedTheme})` : "Switch theme"}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden className="transition-transform duration-200 ease-out group-hover:rotate-[15deg]">
        {/* Shows the theme you'd switch to; rendered for both before mount via CSS */}
        <g className="dark:hidden">
          <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
        </g>
        <g className="hidden dark:inline">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}
