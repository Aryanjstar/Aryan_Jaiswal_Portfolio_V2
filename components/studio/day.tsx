"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { Img } from "@/components/site/img";
import { type Shot, shotFile, type ShotGroup, shotLine } from "@/content/day";

/** Clips never start by themselves with reduced motion or data saver on. */
const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/** Page copies only: the full file is for the full view. */
const srcSet = (s: Shot) => [...[480, 960, 1440].filter((w) => w < s.w).map((w) => `/studio/day/${s.id}-${w}.webp ${w}w`), ...(s.w <= 1440 ? [`${shotFile(s)} ${s.w}w`] : [])].join(", ");

/**
 * Phone and tablet: a strip to swipe for each group. Desktop: full rows, nothing cropped. Every tile is a plain link to its file,
 * so it works without JS. Clips are silent and play only while they are on screen; one button pauses them all.
 */
export function Day({ groups }: { groups: ShotGroup[] }) {
  const shots = groups.flatMap((g) => g.shots);
  const list = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [paused, setPaused] = useState(true);
  const shot = open === null ? null : shots[open];

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the server can't know the visitor's motion setting
  useEffect(() => setPaused(quiet()), []);

  useEffect(() => {
    const clips = [...(list.current?.querySelectorAll("video") ?? [])];
    if (paused || open !== null) return clips.forEach((v) => v.pause());
    const seen = new IntersectionObserver((es) => es.forEach(({ target, isIntersecting }) => (isIntersecting ? (target as HTMLVideoElement).play().catch(() => {}) : (target as HTMLVideoElement).pause())), { threshold: 0.6 });
    clips.forEach((v) => seen.observe(v));
    return () => seen.disconnect();
  }, [paused, open]);

  /** The tile grows into the full view, and shrinks back, where the browser can. */
  function morph(tile: Element | null | undefined, update: () => void, closing = false) {
    const pic = tile?.querySelector<HTMLElement>(".shot-frame");
    if (!pic || !document.startViewTransition || quiet()) return update();
    if (!closing) pic.style.viewTransitionName = "shot";
    document
      .startViewTransition(() => {
        pic.style.viewTransitionName = closing ? "shot" : "";
        update();
      })
      .finished.finally(() => (pic.style.viewTransitionName = ""));
  }

  function show(e: React.MouseEvent<HTMLAnchorElement>, i: number) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    morph(e.currentTarget, () => {
      flushSync(() => setOpen(i));
      dialog.current?.showModal();
    });
  }

  function close() {
    const tile = open === null ? null : list.current?.querySelectorAll(".day > li")[open];
    morph(tile, () => {
      dialog.current?.close();
      flushSync(() => setOpen(null));
      // After the dialog has closed: until then the tiles are inert, and the browser would send focus back to the first one opened.
      tile?.querySelector("a")?.focus({ preventScroll: true });
      tile?.scrollIntoView({ block: "nearest", inline: "center" });
    }, true);
  }

  const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + shots.length) % shots.length));

  return (
    <>
      <p className="day-pause">
        <button type="button" className="btn btn-secondary" onClick={() => setPaused(!paused)}>
          {paused ? "Play the clips" : "Pause the clips"}
        </button>
      </p>
      <div ref={list} className="day-groups">
        {groups.map((g, n) => (
          <section key={n} aria-label={g.title}>
            {g.title && <h2 className="day-title">{g.title}</h2>}
            <ul className="day">
              {g.shots.map((s) => (
                <li key={s.id} style={{ "--ar": s.w / s.h } as React.CSSProperties}>
                  <a href={shotFile(s)} onClick={(e) => show(e, shots.indexOf(s))} className="shot" aria-label={`${s.clip ? "Play clip" : "Open photo"}: ${s.alt}`}>
                    <span className="shot-frame">
                      {s.clip ? (
                        <video src={`/studio/day/${s.id}.mp4`} poster={`/studio/day/${s.id}.webp`} width={s.w} height={s.h} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />
                      ) : (
                        <Img src={`/studio/day/${s.id}-960.webp`} srcSet={srcSet(s)} sizes={`(min-width: 1024px) ${Math.round((s.w / s.h) * 34)}vw, ${s.w > s.h ? 125 : 75}vw`} alt={s.alt} width={s.w} height={s.h} />
                      )}
                    </span>
                    <span className="shot-text">
                      {s.time && <time>{s.time}</time>} {s.place}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="shot-dialog"
        aria-label="Photos and clips"
        onCancel={(e) => (e.preventDefault(), close())}
        onClick={(e) => e.target === e.currentTarget && close()}
        onKeyDown={(e) => (e.key === "ArrowRight" ? step(1) : e.key === "ArrowLeft" && step(-1))}
      >
        {shot && (
          <>
            <div className="shot-view" style={{ "--ar": shot.w / shot.h } as React.CSSProperties}>
              {shot.clip ? (
                <video key={shot.id} src={shotFile(shot)} poster={`/studio/day/${shot.id}.webp`} aria-label={shot.alt} width={shot.w} height={shot.h} muted loop playsInline controls autoPlay={!quiet()} />
              ) : (
                <Img key={shot.id} priority src={shotFile(shot)} alt={shot.alt} width={shot.w} height={shot.h} />
              )}
            </div>
            <p className="shot-line" aria-live="polite">
              {shotLine(shot)}
            </p>
            <div className="shot-keys">
              <button type="button" onClick={() => step(-1)}>
                Previous
              </button>
              <button type="button" onClick={close}>
                Close
              </button>
              <button type="button" onClick={() => step(1)}>
                Next
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
