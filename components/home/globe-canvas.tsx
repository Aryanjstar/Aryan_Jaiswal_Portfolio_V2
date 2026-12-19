"use client";

import { useEffect, useRef } from "react";

import globe from "@/content/globe-dots.json";

// A dotted Earth drawn on a 2D canvas (no WebGL, no 3D library; CLAUDE.md performance rules).
// Orthographic projection of ~4.7K land dots (Natural Earth, each tagged with its country); drag, swipe or arrow
// keys rotate it; it spins slowly when idle. Tap or click a spot (Enter for the one facing you) to name the
// country and draw an arc from Bangalore with the distance (D-59).
// Loaded only when the contact section is near (see globe.tsx), so it is not part of first-load JS.

type Place = { name: string; lat: number; lng: number; main?: boolean };
const PLACES: Place[] = [
  { name: "Bangalore", lat: 12.97, lng: 77.59, main: true },
  { name: "Dharwad", lat: 15.46, lng: 75.01 },
];
const HOME = { lng: -77.6, tilt: 16 }; // start facing India
const RAD = Math.PI / 180;
const SPIN = 5; // degrees per second when idle
const ARC_MS = 650;
const TAP_PX = 6; // a pointer that moves less than this is a tap, not a drag

const BLR = PLACES[0];
const unit = (lat: number, lng: number): [number, number, number] => [
  Math.cos(lat * RAD) * Math.cos(lng * RAD),
  Math.cos(lat * RAD) * Math.sin(lng * RAD),
  Math.sin(lat * RAD),
];
/** Great-circle distance in km (haversine on the mean Earth radius). */
function km(aLat: number, aLng: number, bLat: number, bLng: number) {
  const s1 = Math.sin(((bLat - aLat) * RAD) / 2);
  const s2 = Math.sin(((bLng - aLng) * RAD) / 2);
  return 2 * 6371 * Math.asin(Math.sqrt(s1 * s1 + Math.cos(aLat * RAD) * Math.cos(bLat * RAD) * s2 * s2));
}
function distanceText(d: number) {
  if (d < 30) return "home, Bangalore";
  const n = d < 1000 ? Math.round(d / 10) * 10 : Math.round(d / 100) * 100;
  return `${n.toLocaleString("en-IN")} km from Bangalore`;
}
type Pick = { lat: number; lng: number; name: string | null; text: string; at: number };

export default function GlobeCanvas({ label }: { label: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const chip = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const live = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const box = wrap.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pts = new Float32Array(globe.dots as number[]); // lat, lng, country index triples
    const vecs = new Float32Array((pts.length / 3) * 3);
    for (let i = 0, j = 0; i < pts.length; i += 3, j += 3) vecs.set(unit(pts[i], pts[i + 1]), j);
    const names = globe.names as string[];
    let pick: Pick | null = null;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const rot = { lng: HOME.lng, tilt: HOME.tilt };
    let vel = 0; // inertia after a drag, degrees per ms
    let size = 0;
    let dpr = 1;
    let colors = { dot: "#000", blue: "#0071e3", rim: "#ccc", label: "#000" };
    let font = "system-ui, sans-serif";
    let visible = false;
    let raf = 0;
    let last = 0;
    let drag: { x: number; y: number; t: number; id: number; x0: number; y0: number } | null = null;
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
      for (let i = 0; i < pts.length; i += 3) {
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
      drawPick(now, c, r);
    }

    /** Arc from Bangalore to the picked spot, a ripple where it landed, and the label chip that follows it. */
    function drawPick(now: number, c: number, r: number) {
      const box2 = chip.current;
      if (!pick) {
        if (box2) box2.style.opacity = "0";
        return;
      }
      const t = reduce.matches ? 1 : Math.min(1, (now - pick.at) / ARC_MS);
      const ease = 1 - Math.pow(1 - t, 3);
      const a = unit(BLR.lat, BLR.lng);
      const b = unit(pick.lat, pick.lng);
      const omega = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
      const steps = 64;
      const lift = Math.min(0.22, 0.04 + omega * 0.09);
      ctx!.lineWidth = 2;
      ctx!.strokeStyle = colors.blue;
      ctx!.lineCap = "round";
      let pen = false;
      ctx!.beginPath();
      for (let k = 0; k <= steps * ease; k++) {
        const u = k / steps;
        let v: number[];
        if (omega < 1e-4) v = a;
        else {
          const s1 = Math.sin((1 - u) * omega) / Math.sin(omega);
          const s2 = Math.sin(u * omega) / Math.sin(omega);
          v = [s1 * a[0] + s2 * b[0], s1 * a[1] + s2 * b[1], s1 * a[2] + s2 * b[2]];
        }
        const lat = Math.asin(Math.max(-1, Math.min(1, v[2]))) / RAD;
        const lng = Math.atan2(v[1], v[0]) / RAD;
        const p = project(lat, lng);
        const h = 1 + lift * Math.sin(Math.PI * u);
        // Hidden behind the globe unless lifted past its edge.
        const show = p.z > 0 || Math.hypot(p.x * h, p.y * h) > 1;
        if (!show) {
          pen = false;
          continue;
        }
        const x = c + p.x * h * r;
        const y = c - p.y * h * r;
        if (pen) ctx!.lineTo(x, y);
        else ctx!.moveTo(x, y);
        pen = true;
      }
      ctx!.globalAlpha = 0.9;
      ctx!.stroke();
      ctx!.globalAlpha = 1;

      const p = project(pick.lat, pick.lng);
      const x = c + p.x * r;
      const y = c - p.y * r;
      const seen = p.z > 0.05;
      if (seen) {
        const k = reduce.matches ? 1 : Math.min(1, (now - pick.at) / 700);
        if (k < 1) {
          ctx!.beginPath();
          ctx!.arc(x, y, 3 + k * 22, 0, Math.PI * 2);
          ctx!.strokeStyle = colors.blue;
          ctx!.globalAlpha = (1 - k) * 0.8;
          ctx!.lineWidth = 2;
          ctx!.stroke();
          ctx!.globalAlpha = 1;
        }
        ctx!.beginPath();
        ctx!.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx!.fillStyle = colors.blue;
        ctx!.fill();
      }
      if (box2) {
        box2.style.opacity = seen && t >= 0.6 ? String(Math.min(1, p.z * 2)) : "0";
        // Keep the chip inside the globe's square so it never pushes the page sideways on phones.
        const half = (box2.firstElementChild as HTMLElement).offsetWidth / 2;
        box2.style.transform = `translate(${Math.max(half, Math.min(size - half, x))}px, ${y}px)`;
      }
    }

    /** Screen point → lat/lng on the visible face, or null off the globe. */
    function unproject(sx: number, sy: number) {
      const r = size * 0.46;
      const c = size / 2;
      const x = (sx - c) / r;
      const y = (c - sy) / r;
      const d = x * x + y * y;
      if (d > 1) return null;
      const z = Math.sqrt(1 - d);
      const t = rot.tilt * RAD;
      const y0 = y * Math.cos(t) + z * Math.sin(t);
      const z0 = -y * Math.sin(t) + z * Math.cos(t);
      const lat = Math.asin(Math.max(-1, Math.min(1, y0))) / RAD;
      let lng = Math.atan2(x, z0) / RAD - rot.lng;
      lng = ((((lng + 180) % 360) + 360) % 360) - 180;
      return { lat, lng };
    }

    /** The country under a point: the nearest land dot within ~2.5°, else open water. */
    function countryAt(lat: number, lng: number) {
      const q = unit(lat, lng);
      let best = -1;
      let at = -1;
      for (let j = 0, i = 0; j < vecs.length; j += 3, i += 3) {
        const dot = q[0] * vecs[j] + q[1] * vecs[j + 1] + q[2] * vecs[j + 2];
        if (dot > best) (best = dot), (at = i);
      }
      if (best < Math.cos(2.5 * RAD)) return null;
      const ci = pts[at + 2];
      return ci >= 0 ? names[ci] : null;
    }

    function choose(sx: number, sy: number) {
      const ll = unproject(sx, sy);
      if (!ll) return clear();
      const name = countryAt(ll.lat, ll.lng);
      const text = distanceText(km(BLR.lat, BLR.lng, ll.lat, ll.lng));
      pick = { ...ll, name, text, at: performance.now() };
      if (chip.current) {
        chip.current.querySelector("b")!.textContent = name ?? "Open water";
        chip.current.querySelector("span")!.textContent = text;
      }
      if (live.current) live.current.textContent = `${name ?? "Open water"}, ${text}`;
      vel = 0;
      if (!raf) draw(performance.now());
    }
    function clear() {
      pick = null;
      if (live.current) live.current.textContent = "";
      if (!raf) draw(performance.now());
    }

    const loop = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      if (!drag) {
        if (Math.abs(vel) > 0.0005) {
          rot.lng += vel * dt;
          vel *= Math.pow(0.94, dt / 16);
        } else if (!reduce.matches && !pick && now - interacted > 1600) {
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
      drag = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, x0: e.clientX, y0: e.clientY };
      vel = 0;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return hover(e);
      if (e.pointerId !== drag.id) return;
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
      const tap = e.type === "pointerup" && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < TAP_PX;
      drag = null;
      if (tap) {
        const rect = el.getBoundingClientRect();
        choose(e.clientX - rect.left, e.clientY - rect.top);
      }
      interacted = performance.now();
      if (reduce.matches) vel = 0;
    };
    // Mouse hover names the country under the cursor (fine pointers only; touch uses taps).
    let hoverFrame = 0;
    function hover(e: PointerEvent) {
      if (!fine.matches || e.pointerType !== "mouse" || !tip.current) return;
      cancelAnimationFrame(hoverFrame);
      const rect = el.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      hoverFrame = requestAnimationFrame(() => {
        const ll = unproject(sx, sy);
        const name = ll && countryAt(ll.lat, ll.lng);
        tip.current!.textContent = name ?? "";
        tip.current!.style.opacity = name ? "1" : "0";
        tip.current!.style.transform = `translate(${Math.min(sx + 14, size - tip.current!.offsetWidth)}px, ${sy + 14}px)`;
      });
    }
    const leave = () => {
      cancelAnimationFrame(hoverFrame);
      if (tip.current) tip.current.style.opacity = "0";
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        return choose(size / 2, size / 2);
      }
      if (e.key === "Escape" && pick) {
        e.preventDefault();
        return clear();
      }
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
    el.addEventListener("pointerleave", leave);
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
      el.removeEventListener("pointerleave", leave);
      box.removeEventListener("keydown", key);
      cancelAnimationFrame(hoverFrame);
    };
  }, []);

  return (
    <div
      ref={wrap}
      tabIndex={0}
      role="group"
      aria-roledescription="globe"
      aria-label={`${label}. Drag, or use the arrow keys, to rotate. Tap a spot, or press Enter for the one in front, to name the country. Home resets.`}
      className="globe-box relative aspect-square w-full cursor-grab rounded-full outline-offset-4 active:cursor-grabbing"
    >
      <canvas ref={canvas} aria-hidden data-symbiote-wash className="absolute inset-0 h-full w-full touch-pan-y select-none" />
      {/* The chip sits at the picked spot (moved by the draw loop); its text is set when a spot is picked. */}
      <div ref={chip} aria-hidden className="globe-chip pointer-events-none absolute left-0 top-0" style={{ opacity: 0 }}>
        <div className="globe-chip-in">
          <b />
          <span />
        </div>
      </div>
      <div ref={tip} aria-hidden className="globe-tip pointer-events-none absolute left-0 top-0" style={{ opacity: 0 }} />
      <span ref={live} className="sr-only" aria-live="polite" />
    </div>
  );
}
