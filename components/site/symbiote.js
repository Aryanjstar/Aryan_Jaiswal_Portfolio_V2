// Symbiote · Copyright (c) 2026 Vishal Kaithoju · MIT License · https://github.com/vishalx0707/symbiote
// Adapted for aryanjaiswal.in: the drawing code below `layer()` is the original, except that the wash skips canvases
// marked `data-symbiote-wash` (transparent artwork like the globe) and lands on this site's palette: a pure invert
// plus a small "lift" layer, because the dark theme is invert(light) + rgb(10 10 10) (D-60, D-63), and a "hue" layer
// that keeps blue blue: inverted blue is orange, so inside the sweep every coloured pixel takes the accent's hue
// while greys (no saturation) are left alone (D-63). The runner differs: it
// does not own the button or storage (next-themes does); it tints the page scrollbar as the sweep crosses it, swaps
// the theme in one frame (crossfading the last few levels where View Transitions exist), then calls `onDone`.
// Loaded on demand from the theme toggle, so it costs nothing on first load.

/**
 * Sweep the page from the button. `dark` is where we are heading. Returns `flip(dark)` to reverse mid-sweep
 * (a second click), or null when the sweep can't run (caller should switch instantly).
 * @param {HTMLElement} button
 * @param {boolean} dark
 * @param {(dark: boolean) => void} onDone
 * @returns {{ flip: (dark: boolean) => void } | null}
 */
export function sweep(button, dark, onDone) {
  if (document.hidden || !window.Path2D || !window.CSS?.supports('mix-blend-mode', 'difference')) return null
  const mobile = matchMedia('(max-width: 767px), (pointer: coarse)').matches
  const ms = mobile ? (dark ? 1280 : 1140) : dark ? 1780 : 1620
  const rect = button.getBoundingClientRect()
  const wash = layer('wash')
  // The lift needs `plus-lighter`; without it the sweep still works and lands a few levels off (as before D-60).
  const lift = CSS.supports('mix-blend-mode', 'plus-lighter') ? layer('lift') : null
  const hue = CSS.supports('mix-blend-mode', 'hue') ? layer('hue') : null
  const ink = layer('ink')
  const root = document.documentElement
  const ox = rect.left + rect.width / 2,
    oy = rect.top + rect.height / 2
  const events = new AbortController()
  const state = { dark }
  let frame, timeout, done = false

  function finish(value = state.dark, natural = false) {
    if (done) return
    done = true
    events.abort()
    clearTimeout(timeout)
    cancelAnimationFrame(frame)
    // Swap the real theme and drop the canvases in the same frame. If the wash outlived the swap by even one
    // frame, the page would be inverted twice and flash the old theme (D-56). Colour transitions are held
    // off for the swap so nothing fades in from the old palette afterwards.
    const swap = () => {
      const still = document.createElement('style')
      still.textContent = '*,*::before,*::after{transition:none!important}'
      document.head.append(still)
      root.dataset.theme = value ? 'dark' : 'light'
      root.style.colorScheme = value ? 'dark' : 'light'
      root.style.scrollbarColor = ''
      for (const canvas of [wash, lift, hue, ink]) {
        if (!canvas) continue
        canvas.remove()
        canvas.width = 0
      }
      void getComputedStyle(document.body).color
      onDone(value)
      requestAnimationFrame(() => requestAnimationFrame(() => still.remove()))
    }
    // A sweep that ran to its end already shows the new theme to within a few levels (white cards on grey,
    // blue links); a short crossfade carries those last levels instead of a step. Interrupted sweeps swap at once.
    if (natural && document.startViewTransition && !document.hidden) {
      root.classList.add('theme-fade')
      try {
        document.startViewTransition(swap).finished.finally(() => root.classList.remove('theme-fade'))
        return
      } catch {
        root.classList.remove('theme-fade')
      }
    }
    swap()
  }
  const resetTimeout = () => {
    clearTimeout(timeout)
    timeout = setTimeout(finish, ms + 1000)
  }

  let render
  try {
    render = makeField(ink, wash, lift, hue, ox, oy, dark, mobile)
  } catch {
    render = null
  }
  if (!render) return null
  document.body.append(...[wash, lift, hue, ink].filter(Boolean))
  const settle = () => finish()
  const passive = { signal: events.signal, passive: true }
  for (const event of ['resize', 'scroll', 'pagehide']) window.addEventListener(event, settle, passive)
  document.addEventListener('visibilitychange', settle, passive)
  window.visualViewport?.addEventListener('resize', settle, passive)

  // The page scrollbar is drawn by the browser, outside the canvases. Tint it by how much of the right edge the
  // dark side of the sweep (always inside the circle) covers, so it changes with the wave instead of at the end.
  // Phones use overlay scrollbars, so skip the per-frame style write there.
  const far = Math.hypot(Math.max(ox, root.clientWidth - ox), Math.max(oy, root.clientHeight - oy))
  let lastTint = -1
  function tintScrollbar(t) {
    if (mobile) return
    const w = root.clientWidth,
      h = root.clientHeight
    const radius = (far + 8) * (0.62 * t + 0.38 * smooth(t))
    const dx = w - ox
    const half = radius > Math.abs(dx) ? Math.sqrt(radius * radius - dx * dx) : 0
    const covered = clamp((Math.min(h, oy + half) - Math.max(0, oy - half)) / h)
    const k = Math.round(covered * 48) / 48
    if (k === lastTint) return
    lastTint = k
    root.style.scrollbarColor = `${mix(SCROLL.light.thumb, SCROLL.dark.thumb, k)} ${mix(SCROLL.light.track, SCROLL.dark.track, k)}`
  }

  let previous = performance.now()
  let progress = dark ? 0 : 1
  function paint(now) {
    if (done) return
    const elapsed = now - previous
    if (elapsed > 250) return finish()
    if (elapsed >= 15) {
      previous = now
      progress = clamp(progress + (state.dark ? elapsed : -elapsed) / ms)
      if (progress === 0 || progress === 1) return finish(state.dark, true)
      try {
        render(progress)
        tintScrollbar(progress)
      } catch {
        return finish()
      }
    }
    frame = requestAnimationFrame(paint)
  }
  resetTimeout()
  frame = requestAnimationFrame(paint)
  return {
    flip(next) {
      state.dark = next
      resetTimeout()
    },
  }
}

function layer(name) {
  const canvas = document.createElement('canvas')
  canvas.dataset.symbiote = name
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    display: 'block',
    width: '100%',
    height: '100%',
    maxWidth: 'none',
    maxHeight: 'none',
    pointerEvents: 'none',
    zIndex: '2147483647',
    margin: '0',
    border: '0',
    padding: '0',
    background: 'transparent',
    mixBlendMode: name === 'wash' ? 'difference' : name === 'lift' ? 'plus-lighter' : name === 'hue' ? 'hue' : 'normal',
  })
  return canvas
}

// Page scrollbar colours per theme; keep in step with `--scroll-thumb` / `--bg` in app/globals.css.
const SCROLL = {
  light: { thumb: [196, 196, 192], track: [255, 255, 255] },
  dark: { thumb: [61, 61, 61], track: [10, 10, 10] },
}
function mix(a, b, k) {
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(' ')})`
}

// Keep artwork in its original colors. Measure visible rectangles once per sweep.
// The wash inverts (difference with white); the lift adds rgb(10 10 10) on top, which turns the inverse of one
// theme into the other theme's actual colours (D-60). The hue layer gives every coloured pixel under it the accent's
// hue, so inverted blue (orange) reads as blue again; greys have no saturation and stay as they are (D-63).
// All three skip the same holes.
function makeWash(canvas, liftCanvas, hueCanvas, spreading, w, h) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  ctx.scale(canvas.width / w, canvas.height / h)
  const lctx = liftCanvas?.getContext('2d')
  if (lctx) lctx.scale(liftCanvas.width / w, liftCanvas.height / h)
  const hctx = hueCanvas?.getContext('2d')
  if (hctx) hctx.scale(hueCanvas.width / w, hueCanvas.height / h)
  const holes = []
  // Solid-blue controls with white text look the same in both themes, so they keep their colour instead of
  // inverting to orange mid-sweep. Holes follow each element's corner radius.
  const keep = 'img,video,canvas:not([data-symbiote-wash]),.btn-primary,.bg-blue.text-white,[data-symbiote-ignore]'
  for (const el of document.querySelectorAll(keep)) {
    const r = el.getBoundingClientRect()
    if (!r.width || r.bottom <= 0 || r.top >= h || r.right <= 0 || r.left >= w) continue
    const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, r.width / 2, r.height / 2)
    holes.push([r.left, r.top, r.width, r.height, radius])
  }
  const paint = (c, boundary, color) => {
    c.clearRect(0, 0, w, h)
    c.save()
    c.clip(boundary, 'evenodd')
    c.fillStyle = color
    c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'destination-out'
    for (const [x, y, hw, hh, radius] of holes) {
      if (radius && c.roundRect) {
        c.beginPath()
        c.roundRect(x, y, hw, hh, radius)
        c.fill()
      } else c.clearRect(x, y, hw, hh)
    }
    c.restore()
  }
  return (boundary) => {
    if (!spreading) boundary.rect(0, 0, w, h)
    // Without the lift, keep the original's slightly grey wash going dark so it stays close to the palette.
    paint(ctx, boundary, lctx || !spreading ? '#ffffff' : '#f5f5f5')
    if (lctx) paint(lctx, boundary, 'rgb(10 10 10)')
    if (hctx) paint(hctx, boundary, '#0071e3')
  }
}

const { min, max, hypot, sin, cos, PI } = Math
const tau = 2 * PI
const clamp = (u) => max(0, min(1, u))
function smooth(u) {
  const s = clamp(u)
  return s * s * (3 - 2 * s)
}

// Draw contours with a changing cross section instead of constant-width strokes.
// Highlights follow the normals of the strand and break up around each bend.
function ribbon(c, points, color, offset, thickness, closed = false) {
  const count = points.length
  const path = new Path2D()
  for (const side of [1, -1]) {
    for (let j = 0; j <= count; j++) {
      const n = closed ? j % count : min(j, count - 1)
      const p = points[side === 1 ? n : count - 1 - n]
      const half = typeof thickness === 'number' ? thickness : thickness(p)
      const d = p.r * (offset + side * half)
      path.lineTo(p.x + p.nx * d, p.y + p.ny * d)
    }
  }
  c.fillStyle = color
  c.fill(path)
}

function coat(c, points, closed = false) {
  // Round tight turns before offsetting the spine into two edges.
  if (!closed) {
    for (let pass = 0; pass < 2; pass++) {
      let prev = points[0]
      for (let i = 1; i < points.length - 1; i++) {
        const p = points[i],
          next = points[i + 1]
        const x = (prev.x + 2 * p.x + next.x) / 4,
          y = (prev.y + 2 * p.y + next.y) / 4
        prev = p
        points[i] = { ...p, x, y }
      }
    }
  }
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    const prev = points[i - 1] || (closed ? points.at(-1) : p)
    const next = points[i + 1] || (closed ? points[0] : p)
    const dx = next.x - prev.x,
      dy = next.y - prev.y
    const length = hypot(dx, dy) || 1
    p.nx = -dy / length
    p.ny = dx / length
    const facing = 0.55 * p.nx + 0.83 * p.ny
    p.light = smooth(0.57 + 0.48 * facing + 0.34 * sin(p.phase))
    p.glint = smooth(2.8 * (p.light - 0.67) + 0.27 * cos(1.7 * p.phase))
  }
  // Paint a narrow contact shadow along the body, avoiding a full-screen blur.
  c.save()
  c.translate(0, 2)
  ribbon(c, points, '#00091a14', 0, 1.2, closed)
  ribbon(c, points, '#00091a1a', 0, 1.07, closed)
  c.restore()
  ribbon(c, points, '#040508', 0, 1, closed)
  ribbon(c, points, '#11151d', -0.29, (p) => 0.31 * p.light, closed)
  ribbon(c, points, '#28313e', -0.44, (p) => 0.16 * p.light, closed)
  ribbon(c, points, '#627589', -0.49, (p) => 0.07 * p.glint, closed)
  ribbon(c, points, '#c1d4e5', -0.51, (p) => 0.026 * p.glint * p.glint, closed)
  ribbon(c, points, '#1b232e', 0.69, (p) => 0.14 * (1 - 0.8 * p.light), closed)
  ribbon(c, points, '#8e9bae', 0.7, (p) => 0.032 * smooth(0.75 - p.light + 0.32 * cos(p.phase)), closed)
}

function makeField(canvas, wash, lift, hue, x, y, spreading, mobile) {
  const root = document.documentElement
  const w = root.clientWidth,
    h = root.clientHeight
  if (!w || !h) return null
  const far = hypot(max(x, w - x), max(y, h - y))
  const scale = min(mobile ? min(w, h) / 530 : 1.55, far / 1110)
  // A bounded, CPU-backed drawing surface keeps ribbon tessellation off the GPU.
  const dpr = min(1.25, devicePixelRatio, Math.sqrt((mobile ? 540000 : 1250000) / (w * h)))
  canvas.width = wash.width = Math.ceil(w * dpr)
  canvas.height = wash.height = Math.ceil(h * dpr)
  for (const extra of [lift, hue]) {
    if (!extra) continue
    extra.width = wash.width
    extra.height = wash.height
  }
  const c = canvas.getContext('2d', { willReadFrequently: true })
  const shade = makeWash(wash, lift, hue, spreading, w, h)
  if (!c || !shade) return null
  c.scale(canvas.width / w, canvas.height / h)
  const count = mobile ? 36 : 54
  const arms = Array.from({ length: count }, (_, i) => {
    const angle = (tau * (i + 0.31 * sin(i * 31))) / count
    const seed = 3.71 * i
    return {
      angle,
      seed,
      dx: cos(angle),
      dy: sin(angle),
      length: 153 + 80 * sin(8.6 * i) + 46 * cos(i * 17),
      size: 20 + 8 * cos(i * 5.6) + 5 * sin(i * 7.8),
      speed: 17 + 4 * sin(i * 7),
      side: i % 2 ? 1 : -1,
    }
  })
  const segments = mobile ? 160 : 352
  const trunkSteps = mobile ? 26 : 48,
    forkSteps = mobile ? 12 : 22
  const rootSteps = mobile ? 6 : 12
  const angles = Array.from({ length: segments }, (_, i) => {
    const a = (i * tau) / segments
    return { a, dx: cos(a), dy: sin(a) }
  })
  return (t) => {
    c.clearRect(0, 0, w, h)
    const pulse = sin(PI * t)
    const strength = scale * smooth(t * 3.8) * smooth((1 - t) * 4.4)
    const radius = (far + 8) * (0.62 * t + 0.38 * smooth(t))
    const wave = t * 7.5
    function boundary(a) {
      const folds =
        44 * sin(5 * a + wave * 0.4) +
        33 * cos(9 * a - wave * 0.36) +
        20 * sin(16 * a + wave * 0.7) +
        8 * cos(29 * a - wave) +
        4 * sin(43 * a + wave)
      return radius + folds * strength
    }
    const rim = []
    const path = new Path2D()
    for (const { a, dx, dy } of angles) {
      const r = boundary(a)
      const px = x + dx * r,
        py = y + dy * r
      const phase = 23 * a + wave
      rim.push({ x: px, y: py, r: strength * (11 + 4 * sin(phase) + 3 * cos(7 * a - wave)), phase })
      path.lineTo(px, py)
    }
    path.closePath()
    shade(path)
    if (strength < 0.01) return
    coat(c, rim, true)

    for (const { angle, seed, dx, dy, length, size, speed, side } of arms) {
      const base = boundary(angle)
      const bx = x + dx * base,
        by = y + dy * base
      if (bx < -90 * scale || bx > w + 90 * scale || by < -90 * scale || by > h + 90 * scale) continue
      // The tip finds purchase, stretches out and waits while the root catches up.
      // On release, adhesion holds each tip a little longer before it lets go.
      const cycle = t * speed + seed
      const grip = smooth(0.5 + 0.5 * sin(cycle))
      const pull = spreading ? 1 : 0.88 + 0.34 * smooth(0.45 + 0.65 * sin(cycle - 1))
      const reach = strength * (length * (0.74 + 0.32 * grip) + 14 * sin(cycle * 0.63)) * pull
      const thickness = (size * strength * (0.91 - 0.24 * grip)) / Math.sqrt(pull)
      const bend = 0.55 + 0.45 * pulse
      // Sample along a trail fixed in page coordinates. As the root advances,
      // the same bends travel down the body rather than sliding over the page.
      function trail(distance) {
        const k = distance / scale
        return (
          (25 * sin(k * 0.025 + seed) + 10 * cos(k * 0.049 + seed * 3) + 22 * sin(k * 0.014 - seed)) *
          strength *
          bend
        )
      }
      const start = trail(base)
      function center(u) {
        const distance = base + reach * u
        const offset =
          trail(distance) -
          start * (1 - smooth(u * 1.4)) +
          strength * u * (11 * sin(cycle - 5 * u) + 18 * side * cos(cycle * 0.52 - 6 * u))
        return { x: x + dx * distance - dy * offset, y: y + dy * distance + dx * offset }
      }
      const points = []
      // A submerged root narrows into the dark surface behind the advancing rim.
      for (let i = rootSteps; i > 0; i--) {
        const v = i / rootSteps
        const distance = base - 58 * strength * v
        const offset = (trail(distance) - start) * 0.56
        points.push({
          x: x + distance * dx - offset * dy,
          y: y + distance * dy + offset * dx,
          r: thickness * (1 - smooth(v)),
          phase: (distance / scale) * 0.064 - wave + seed,
        })
      }
      for (let i = 0; i <= trunkSteps; i++) {
        const u = i / trunkSteps
        const phase = ((base + reach * u) / scale) * 0.064 - wave + seed
        const taper = 0.72 * (1 - u) ** 2 + 0.28 * (1 - u) + 0.08
        const bulge = (0.15 * sin(phase) + 0.09 * cos(phase * 1.86)) * smooth(u * 6)
        const tip = 0.11 * grip * smooth((u - 0.84) * 9)
        const r = thickness * (taper * (1 + bulge) + tip) * Math.sqrt(clamp((1 - u) * 18))
        points.push({ ...center(u), r, phase })
      }
      // Smaller filaments split away from the trunk on their own rhythm.
      const forks = length > (mobile ? 205 : 140) ? 2 : 1
      for (let j = 0; j < forks; j++) {
        const fork = []
        const origin = j ? 0.53 : 0.25
        const sign = j ? -side : side
        const split = seed + j * 2 + wave * 1.43
        const span = 0.53 + 0.2 * sin(split)
        for (let i = 0; i <= forkSteps; i++) {
          const u = i / forkSteps
          const p = center(origin + u * span)
          const spread = sign * strength * u * (49 + 22 * sin(split + 4 * u) + 13 * sin(seed - u * 9))
          fork.push({
            x: p.x - dy * spread,
            y: p.y + dx * spread,
            r: thickness * (j ? 0.16 : 0.25) * (1 - u) ** 1.25,
            phase: split + u * 9,
          })
        }
        coat(c, fork)
      }
      coat(c, points)
    }
  }
}
