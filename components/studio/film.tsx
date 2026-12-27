"use client";

import { type ReactNode, useRef, useState } from "react";

import { cn } from "@/lib/cn";

type Props = { src: string; title: string; length: string; /** The film's own page. */ page?: string; wide?: boolean; className?: string; children: ReactNode };

/** Opens a film over the page. It is a plain link to the film's page or file, so it works without JS; nothing downloads before a click. */
export function FilmLink({ src, title, length, page, wide, className, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);

  function play(e: React.MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    setPlaying(true);
    dialog.current?.showModal();
  }

  return (
    <>
      <a href={page ?? src} onClick={play} className={className} aria-label={`Play film: ${title}, ${length}`}>
        {children}
      </a>
      <dialog ref={dialog} className={cn("film-dialog", wide && "film-dialog-wide")} aria-label={title} onClose={() => setPlaying(false)} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
        <div className="film-player">{playing && <video src={src} controls autoPlay playsInline />}</div>
        <div className="film-keys">
          {page && (
            <a href={page} className="film-close">
              About this film
            </a>
          )}
          <button type="button" className="film-close" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
      </dialog>
    </>
  );
}

export const PlayIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M8 5.2v13.6a.8.8 0 0 0 1.22.68l11-6.8a.8.8 0 0 0 0-1.36l-11-6.8A.8.8 0 0 0 8 5.2Z" />
  </svg>
);
