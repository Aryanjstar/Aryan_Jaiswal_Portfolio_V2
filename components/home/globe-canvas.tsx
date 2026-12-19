"use client";

import { useEffect, useRef } from "react";

import dots from "@/content/globe-dots.json";

// A dotted Earth drawn on a 2D canvas (no WebGL, no 3D library; CLAUDE.md performance rules).
// Orthographic projection of ~4.7K land dots; drag, swipe or arrow keys rotate it; it spins slowly when idle.
// Loaded only when the contact section is near (see globe.tsx), so it is not part of first-load JS.

type Place = { name: string; lat: number; lng: number; main?: boolean };
const PLACES: Place[] = [
  { name: "Bangalore", lat: 12.97, lng: 77.59, main: true },
  { name: "Dharwad", lat: 15.46, lng: 75.01 },
];
const HOME = { lng: -77.6, tilt: 16 }; // start facing India
const RAD = Math.PI / 180;
const SPIN = 5; // degrees per second when idle

export default function GlobeCanvas({ label }: { label: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const box = wrap.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pts = new Float32Array(dots as number[]); // lat, lng pairs
    const rot = { lng: HOME.lng, tilt: HOME.tilt };
    let vel = 0; // inertia after a drag, degrees per ms
    let size = 0;
    let dpr = 1;
    let colors = { dot: "#000", blue: "#0071e3", rim: "#ccc", label: "#000" };
    let font = "system-ui, sans-serif";
    let visible = false;
    let raf = 0;
    let last = 0;
    let drag: { x: number; y: number; t: number; id: number } | null = null;
    let interacted = 0; // time of the last user rotation; idle spin waits a moment after it

    const readColors = () => {
      const cs = getComputedStyle(box);
      colors = {
        dot: cs.getPropertyValue("--ink").trim() || "#1d1d1f",
        blue: cs.getPropertyValue("--blue").trim() || "#0071e3",
        rim: cs.getPropertyValue("--hairline").trim() || "#d2d2d7",
        label: cs.getPropertyValue("--ink-2").trim() || cs.getPropertyValue("--ink").trim() || "#1d1d1f",
      };
      font = cs.fontFamily || font;
    };

    const resize = () => {
      size = box.clientWidth;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(size * dpr);
      el.height = Math.round(size * dpr);
      draw(performance.now());
    };

    const project = (lat: number, lng: number) => {
      const la = lat * RAD;
      const lo = (lng + rot.lng) * RAD;
      const t = rot.tilt * RAD;
      const x = Math.cos(la) * Math.sin(lo);
      const y0 = Math.sin(la);
      const z0 = Math.cos(la) * Math.cos(lo);
      const y = y0 * Math.cos(t) - z0 * Math.sin(t);
      const z = y0 * Math.sin(t) + z0 * Math.cos(t);
      return { x, y, z };
    };

    function draw(now: number) {
      const r = size * 0.46;
      const c = size / 2;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, size, size);
      // Rim
      ctx!.beginPath();
      ctx!.arc(c, c, r, 0, Math.PI * 2);
      ctx!.strokeStyle = colors.rim;
      ctx!.lineWidth = 1;
      ctx!.stroke();
      // Land dots, fading toward the edge for depth
      ctx!.fillStyle = colors.dot;
      const dot = Math.max(1, size / 300);
      for (let i = 0; i < pts.length; i += 2) {
        const p = project(pts[i], pts[i + 1]);
        if (p.z <= 0.02) continue;
        ctx!.globalAlpha = 0.18 + 0.62 * p.z;
        ctx!.fillRect(c + p.x * r - dot / 2, c - p.y * r - dot / 2, dot, dot);
      }
      ctx!.globalAlpha = 1;
      // Places
      ctx!.font = `500 ${Math.max(11, size / 30)}px ${font}`;
      for (const pl of PLACES) {
        const p = project(pl.lat, pl.lng);
        if (p.z <= 0.05) continue;
        const x = c + p.x * r;
        const y = c - p.y * r;
        ctx!.globalAlpha = Math.min(1, p.z * 1.6);
        if (pl.main && !reduce.matches) {
          const k = (now % 2200) / 2200; // a soft ping
          ctx!.beginPath();
          ctx!.arc(x, y, 4 + k * 14, 0, Math.PI * 2);
          ctx!.strokeStyle = colors.blue;
          ctx!.globalAlpha = (1 - k) * 0.6 * Math.min(1, p.z * 1.6);
          ctx!.lineWidth = 1.5;
          ctx!.stroke();
          ctx!.globalAlpha = Math.min(1, p.z * 1.6);
        }
        ctx!.beginPath();
        ctx!.arc(x, y, pl.main ? 4.5 : 3, 0, Math.PI * 2);
        ctx!.fillStyle = pl.main ? colors.blue : colors.label;
        ctx!.fill();
        if (pl.main) {
          ctx!.fillStyle = colors.label;
          ctx!.fillText(pl.name, x + 9, y + 4);
        }
      }
      ctx!.globalAlpha = 1;
    }

    const loop = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      if (!drag) {
        if (Math.abs(vel) > 0.0005) {
          rot.lng += vel * dt;
          vel *= Math.pow(0.94, dt / 16);
        } else if (!reduce.matches && now - interacted > 1600) {
          rot.lng += (SPIN * dt) / 1000;
        }
      }
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(loop);
      box.removeAttribute("data-paused");
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      box.setAttribute("data-paused", "");
    };

    // Pointer: horizontal drags spin, vertical drags tilt a little; page scrolling still works on touch (pan-y).
    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      vel = 0;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now();
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      const deg = (dx / size) * 180;
      rot.lng += deg;
      rot.tilt = Math.max(-40, Math.min(40, rot.tilt + (dy / size) * 90));
      vel = deg / Math.max(1, now - drag.t);
      drag = { ...drag, x: e.clientX, y: e.clientY, t: now };
      interacted = now;
      if (!raf) draw(now);
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      interacted = performance.now();
      if (reduce.matches) vel = 0;
    };
    const key = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 30 : 10;
      if (e.key === "ArrowLeft") rot.lng -= step;
      else if (e.key === "ArrowRight") rot.lng += step;
      else if (e.key === "ArrowUp") rot.tilt = Math.max(-40, rot.tilt - step / 2);
      else if (e.key === "ArrowDown") rot.tilt = Math.min(40, rot.tilt + step / 2);
      else if (e.key === "Home") Object.assign(rot, HOME);
      else return;
      e.preventDefault();
      vel = 0;
      interacted = performance.now();
      if (!raf) draw(interacted);
    };

    readColors();
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const themeObs = new MutationObserver(() => {
      readColors();
      draw(performance.now());
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(box);
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", vis);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    box.addEventListener("keydown", key);
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      themeObs.disconnect();
      document.removeEventListener("visibilitychange", vis);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      box.removeEventListener("keydown", key);
    };
  }, []);

  return (
    <div
      ref={wrap}
      tabIndex={0}
      role="group"
      aria-roledescription="globe"
      aria-label={`${label}. Drag, or use the arrow keys, to rotate. Home resets.`}
      className="globe-box relative aspect-square w-full cursor-grab rounded-full outline-offset-4 active:cursor-grabbing"
    >
      <canvas ref={canvas} aria-hidden data-symbiote-wash className="absolute inset-0 h-full w-full touch-pan-y select-none" />
    </div>
  );
}
