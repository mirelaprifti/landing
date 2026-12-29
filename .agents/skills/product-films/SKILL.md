---
name: product-films
description: Make product videos entirely in code, the way Polar makes theirs. A typed storyboard, one GSAP timeline per scene, a live browser preview with a frame-accurate scrubber, and a renderer that steps headless Chromium frame by frame into ffmpeg, so the preview and the final MP4 are identical. Sound is generated from cues the scenes emit, so it stays in sync through every retime. Use when asked to make, extend, retime, debug or render a product video, launch film, feature announcement, motion piece or animated explainer, or to set up a new code-defined video project.
---

# Product films in code

This is how we make product videos at Polar.

There is no editing software and no After Effects project. A film is a small web app. The picture is the
DOM (or a canvas/WebGL layer) on a fixed-size stage. Every movement lives on one paused GSAP master
timeline. Rendering seeks that timeline to each frame in headless Chromium, takes a screenshot and pipes
it to ffmpeg. The preview and the renderer run the same code and the same `seek(t)`, so **what you scrub
in the browser is exactly what gets rendered**, frame for frame, at any frame rate or resolution.

What that buys you:

- **The film is text.** Copy, timings and shots live in one TypeScript file. Changes are diffs, reviewable and revertible.
- **Retiming is free.** Scenes are timed relative to themselves, and sound is derived from the motion, so moving a beat moves everything attached to it.
- **Renders are exact and repeatable.** Every frame is computed, not interpolated or captured in real time. Render 720p for a draft and 4K for delivery from the same source.
- **An agent can direct it.** It can read the storyboard, change it, render a still or a contact sheet, look at the result and iterate.

This skill describes the architecture only. Look, typefaces, colour, easing curves, pacing and sound
design are decisions for each film (see **The look**).

## Starting a film

- **Extending a film:** films made this way are folders with a `src/storyboard.ts` and `scripts/render.mjs`.
  Work in the one the person points you to; if they don't, ask where it is.
- **A new film, with an existing one to start from:** copy its whole folder (without `node_modules` and
  `out`) and strip it down: rename `package.json#name`, change the Vite port, empty the storyboard and
  delete the scene types you don't need.
- **A new film from nothing:** write out every file in the **Appendix**, run its smoke test, then replace
  the example storyboard and scene with the real film. Every feature this skill describes is in the
  Appendix unless it is listed under **Extensions**.

Keep each film standalone, with its own `package.json`, lockfile and `public/assets`, so it can still be
rendered years later when nothing around it is the same. Copy engine code between films rather than
sharing a package.

Requirements: Node 20.11 or newer (the scripts use `import.meta.dirname`), pnpm, ffmpeg on the PATH, and
Playwright's Chromium (`pnpm exec playwright install chromium`; the scripts fall back to an installed
Chrome). pnpm 10 prints "Ignored build scripts: esbuild"; that is harmless, nothing needs approving.

Pick a rendering surface per film:

| Surface | Use it for | How scenes draw |
| --- | --- | --- |
| DOM + CSS (+ inline SVG) | Type-led films, UI recreations, cards, layouts, vector construction | Scenes build elements and tween their CSS/attributes. This is what the Appendix sets up |
| Canvas 2D + three.js into one WebGL target | Films with a single post-processed look (pixel art, screen effects, 3D wireframes) | Scenes tween plain objects and paint every frame. A final shader composites the layers (see **Extensions**) |

## Project layout

```
index.html            #viewport > #stage, #ui; loads src/main.ts
vite.config.ts        { server: { port } } (one port per film so several previews can run at once)
.gitignore            node_modules, out
src/
  storyboard.ts       THE FILM: `video` (width, height, fps), `theme` (film-wide settings), `storyboard: Scene[]`
  main.ts             boot (stage size, theme → CSS variables, fonts, build), window.__video, preview player
  style.css           structural styles + @font-face; the film's look reads the CSS variables from `theme.vars`
  engine/
    stage.ts          builds the master timeline from the storyboard; SceneCtx; seek(); findOverlaps()
    motion.ts         registers named eases from `theme.motion`; `curves[name](p)` for onFrame code
    dom.ts            el(), splitWords(), rng(seed), show()/hide()
    sound.ts          SoundKind union, synthesize(), wavBase64()
  scenes/
    index.ts          registry: Scene union type + `builders` map
    <type>.ts         one file per scene TYPE
scripts/
  render.mjs          renderer: video, scene, range, still, contact sheet, crop, remux
  check.mjs           tweens fighting over one property + scrub exactness
  trace.mjs           one property sampled on every frame: jumps, jerks, scrub mismatches
public/assets/        fonts, images, video, music, sfx
out/                  renders and anything throwaway (gitignored)
```

Put any verification script you write in the film's `scripts/` folder: a script outside the film can't
resolve `playwright` or `vite`. Delete it, or keep it if it is generally useful.

## The storyboard

`src/storyboard.ts` is the only file most edits touch. It exports:

- `video = { width, height, fps }`: the stage size in px and the frame rate. All sizes in scenes are stage px; output resolution is changed at render time with `--height`, never by changing the stage.
- `theme`: film-wide settings. In the Appendix: `vars` (CSS custom properties set on `#stage`: colours, font stacks, sizes), `motion` (named eases) and `sound` (`volume`). Put every film-wide knob here with a doc comment saying what it does.
- `storyboard: Scene[]`: the ordered scenes.

Every scene shares a base:

```ts
interface SceneBase {
  id?: string        // shown in the scrubber; `pnpm render --scene <id>`. Always set it: the default is `<type>-<index>`, which changes when scenes are inserted
  duration?: number  // seconds. Scene types declare `duration: number` in their own interface (required), unless they export `duration(cfg)` to derive it
  overlap?: number   // start this many seconds before the previous scene ends
  under?: boolean    // with overlap: draw underneath the previous scene instead of on top
}
```

### Timing, overlaps and length

- Scenes play back to back: `start = max(0, prevEnd − overlap)`, `end = start + duration`.
- **Total length** = sum of durations − sum of overlaps. The renderer and `pnpm check` print it, with every
  scene's start and end. For a brief with a fixed length, set durations and overlaps so that sum comes out
  right, and confirm it in that printout.
- `overlap` is always measured against the scene *immediately before*. Inserting a scene changes what the
  next scene's overlap refers to. Keep the overlap values (they describe transitions, not absolute times)
  unless the person asked for something to happen at a particular film time, then recheck the printout.
- During an overlap both scenes are visible. The later one is drawn on top unless it has `under: true`.
  Scenes are transparent: put the film's background on `#stage`, not on each scene. A scene with an opaque
  background covers the outgoing scene the moment the overlap starts, which turns a crossfade into a hard
  cut (unless it is `under`, or fades its own background in).
- Times inside a scene config are **seconds from that scene's start**, so a scene can be moved or retimed
  without touching its internals. Use object-shaped timing (`at: { title: 0.3, sub: 1.1, out: 3.4 }`) for
  scenes with several beats, so each beat is named.

Keep content (copy, image choices, numbers, beat times) in the storyboard and behaviour in the scene type.
A scene type is reusable; a storyboard entry is one use of it. When numbers recur across scenes, define
them once as constants at the top of the storyboard so the film stays consistent.

## The look

Look, typefaces, colour, easing curves and sound design are not in this skill. Take them from the person
you are working with, or from the film you are extending. If neither gives you one, ask before building.
If they want you to go ahead anyway, use neutral placeholders, keep every one of them in `theme` (and the
font files in `public/assets/fonts`), and say in your reply which values are placeholders.

Wherever the look comes from, set sizes for the stage, not the browser: on a 1920×1080 stage, body copy
is roughly 40–60 px and headlines well above that. The browser default of 16 px is unreadable in a render.

**Fonts.** Declare every face with `@font-face` in `src/style.css` (files in `public/assets/fonts`) or
import a package such as `@fontsource/<family>/<weight>.css` in `main.ts`; import only the weights and
subsets you use. `main.ts` awaits every face declared that way before building (text is measured while
building). A face that is never declared falls back to the browser default, silently.

## The stage (how the timeline is built)

`buildStage(root, storyboard, W, H, post?)`:

1. For each scene: look up `builders[cfg.type]`, compute `start`/`end`, create a `div.scene` (z-index rises
   with order; `under` slips it below the previous one), create a child `gsap.timeline()` and a `SceneCtx`,
   and call `builder.build(ctx, cfg)`.
2. `master.add(sceneTl, start)`; `master.set(node, {visibility:'visible'}, start)` and hidden at `end`
   (the last scene stays visible).
3. Pad the master to the exact film length with `master.set({}, {}, end)`.
4. On every update, run the `onFrame` hooks of scenes whose span contains `t`, then `post(t)` (film-wide
   layers such as grain).
5. **Warm-up pass:** `master.progress(1).progress(0)`. Every tween records its start values once, in
   chronological order; seeking straight to any frame (scrubbing, parallel render workers) is then exact.
6. `seek(t)`: pause, `master.time(clamp(t))`, run hooks.

`SceneCtx` is the whole contract between engine and scenes:

```ts
interface SceneCtx {
  el: HTMLElement                 // the scene's root, already stage-sized
  tl: gsap.core.Timeline          // the scene's own timeline; t = 0 is scene start
  dur: number; W: number; H: number
  onFrame(fn: (t: number) => void): void   // stepped/procedural state; see below
  cue(kind: SoundKind, t: number, opts?: { pan?: number; gain?: number; dur?: number; pitch?: number }): void
}
```

## Writing a scene type

```ts
// src/scenes/rows.ts
import gsap from 'gsap'
import { el } from '../engine/dom'
import type { SceneCtx } from '../engine/stage'

/** Lines of text arriving one after another, centred on the stage. Document every field: these comments are the scene's manual. */
export interface RowsScene {
  type: 'rows'
  duration: number
  rows: string[]
  /** Font size in stage px. */
  size?: number
  /** When the first row lands, and the gap to the next. */
  at?: number
  every?: number
}

export const rows = {
  build(ctx: SceneCtx, cfg: RowsScene) {
    const { tl, H, dur } = ctx
    const wrap = el('div', 'rows', ctx.el)
    Object.assign(wrap.style, { position: 'absolute', left: '0', right: '0', textAlign: 'center', fontSize: `${cfg.size ?? 64}px` })
    const items = cfg.rows.map((text) => el('div', 'row', wrap, text))
    wrap.style.top = `${(H - wrap.offsetHeight) / 2}px` // measured at build time: fonts are loaded, scenes are laid out
    gsap.set(items, { opacity: 0, y: 18 })
    items.forEach((node, i) => {
      const when = (cfg.at ?? 0.4) + i * (cfg.every ?? 0.22)
      tl.to(node, { opacity: 1, y: 0, duration: 0.4, ease: 'settle' }, when)
      ctx.cue('tick', when) // sound is emitted where the motion is scheduled
    })
    tl.to(wrap, { opacity: 0, duration: 0.35, ease: 'settle' }, dur - 0.45)
  },
}
```

Register it in `src/scenes/index.ts`: import the builder and its type, add the type to the `Scene` union
and the builder to `builders`.

### Stepped state: `onFrame`

Anything that is not a tween (a number counting, text typing or scrambling, canvas drawing, three.js
updates) is set in `ctx.onFrame(t => …)`, as a **pure function of scene time `t`**: compute the whole state
from `t`, never from the previous frame. Hooks run on every frame whose film time is inside the scene's
span (both ends included; at a shared boundary both scenes' hooks run). Outside the span a hook doesn't run
and its elements keep what it last wrote, which is invisible because the scene is hidden then. Write the
initial state at build time as well.

```ts
// A counter, inside build(): exact at any frame, in any seek order. Position and size it as `rows` does.
import { curves } from '../engine/motion'
const fmt = new Intl.NumberFormat('en-US') // pin the locale: the default differs between machines
const num = el('div', 'counter', ctx.el, fmt.format(cfg.to)) // measure with the widest value…
num.style.fontVariantNumeric = 'tabular-nums' // …and keep digits equal width, so the layout never moves
const { at, over } = cfg.count
ctx.onFrame((t) => {
  const p = Math.min(1, Math.max(0, (t - at) / over))
  num.textContent = fmt.format(p >= 1 ? cfg.to : Math.floor(curves.settle(p) * cfg.to))
})
num.textContent = fmt.format(0)
```

### Determinism rules (these are what make renders exact)

- **Animate only through `ctx.tl` and `ctx.onFrame`.** No CSS transitions or animations, no
  `requestAnimationFrame`, no `setTimeout`, no `Date.now()`.
- **No `Math.random`.** Use `rng(seed)` (mulberry32) with a fixed seed per scene/element.
- **Pin locales** for any number or date formatting (`Intl.NumberFormat('en-US')`, not `toLocaleString()`).
- **Visibility**: toggle with `show(tl, node, at)` / `hide(tl, node, at)` from `engine/dom`, which set
  `visibility: 'inherit' | 'hidden'`. Use `'inherit'`, never `'visible'`, so children never show through a
  hidden scene. Give anything you later hide an inline starting `visibility`, so seeking backwards restores
  a known value. Never use `display: none` on scenes: hidden scenes must still lay out for measuring.
- **`fromTo` later in a timeline needs `immediateRender: false`**, or its "from" state is applied at build
  time and overwrites what is on screen earlier.
- **Measure at build time.** `main.ts` awaits all fonts before building, so `offsetWidth` etc. are final.
  Never measure inside a tween or a hook. For content that changes (counters, typing), measure with its
  widest or final value. Elements at `opacity: 0` still take up layout space.
- **Continuity across a cut without a cut:** to hand an element from one scene to the next, compute the
  exact px it lands on in scene A, export that constant, and start scene B with the same element at the same
  px (`overlap`, plus `under` so the leaving scene stays on top until it is gone).

### One property, one tween at a time

Two tweens animating the same property of the same element at overlapping times make the value jump.
Because of the warm-up pass, the later tween records its start value when the earlier one has already
finished. So it starts from the earlier tween's *end* value, not from where the element actually is when
the later tween begins, and the element snaps there. `pnpm check` lists every such clash, and the preview
warns about them in the console.

To make a move with several legs, use one of these:

- **One tween with keyframes:** `tl.to(node, { keyframes: [{ y: -60, duration: 0.6, ease: 'settle' }, { y: 40, duration: 0.8, ease: 'drift' }] }, 0.3)`.
- **Chained tweens:** the second starts exactly where the first ends. Shorten the first rather than moving the second, so the overall beat stays where it was.
- **Different properties:** move a wrapper element for one leg and the element itself for the other.

Make the eases agree at each seam. If one leg ends at rest (an ease-out), the next must start from rest
(an ease-in-out); otherwise the speed changes abruptly at the hand-off. **Always name an ease:** leaving it
out gives GSAP's default `power1.out`, which starts at full speed. If no ease in `theme.motion` fits a new
leg, add one there with a doc comment rather than using a built-in inline.

`pnpm check` only sees tweens with a duration. A zero-duration `tl.set` landing inside a running tween on
the same property is not reported; avoid that too.

### Named eases

`theme.motion` maps names to cubic-bezier control points. `registerMotion` registers each with
`CustomEase.create(name, …)`, so any tween can say `ease: 'name'`, and exposes `curves[name](p)` (0..1 in,
0..1 out) for `onFrame` code. Scenes refer to eases only by name, so the film's feel is retuned in one place.

## Preview player (`main.ts`)

`boot()` sizes the stage, sets `theme.vars` as CSS variables on `#stage`, awaits fonts, registers eases,
builds the stage and exposes

```ts
window.__video = { duration, fps, width, height, scenes, cues, seek, show, overlaps, get, wav }
```

`show(t)` is `seek(t)` plus waiting for anything asynchronous (video elements) to reach that exact frame;
the renderer always calls `show`. `get(selector, prop)` reads a property through `gsap.getProperty` (used
by `trace`). `wav()` returns the soundtrack as base64, or `''` when the film has no cues. With `?render` in
the URL, the page adds `body.render` (hides the UI, stage at 0,0) and stops. Otherwise it starts the player:

- The stage is fitted to the window with a CSS transform (the stage itself never resizes).
- A track with one segment per scene (click or drag to scrub), playhead, time, frame number.
- Keys: `space` play/pause, `←/→` one frame, `shift+←/→` one second, `[`/`]` previous/next scene,
  `L` loop current scene, `M` sound on/off.
- The playhead is kept in `sessionStorage`: Vite reloads on save, and you keep watching the same frame.
- Sound plays from the same synthesised buffer the renderer uses, started at the playhead plus the output
  device's latency, and restarted if picture and sound drift more than 60 ms apart.

## Sound

Sound is derived from the picture, not edited against it. Scenes call `ctx.cue(kind, t, { pan, gain, dur, pitch })`
at the same moment they schedule the motion, so **retiming a scene retimes its sound**. `synthesize(cues,
duration, opts)` renders every cue to a stereo buffer at 48 kHz with plain maths (noise from a seeded
`rng`, so it is repeatable); `wavBase64` encodes it; the renderer muxes it in and the preview plays it.

`SoundKind` is a union in `sound.ts`, so a misspelt kind is a type error. Add a kind by adding it to the
union and a voice to `voices` in `synthesize`. The Appendix's two voices are placeholders that prove the
pipeline; the film's sound design replaces them.

## Renderer (`scripts/render.mjs`)

1. Start Vite programmatically (`createServer`; if the port is taken, Vite moves to the next free one).
   Open `?render` in Playwright's Chromium (fallback: installed Chrome) and wait for `window.__video`.
2. Print the film: total length, frames, and every scene's start and end. Fetch the soundtrack via
   `__video.wav()` and write `out/sound.wav` unless there is none or `--no-sound`/`--audio` is given.
3. Open a browser context with `viewport` = stage size and `deviceScaleFactor` = output height / stage
   height (720 draft, 1080, 2160 for 4K, same layout).
4. Make the frame list `f / fps` for the requested range (`--scene id`, `--from/--to`).
5. N worker pages (half the cores by default) pull frame indices from a shared counter: `show(t)`, then a
   JPEG screenshot. Frames go to ffmpeg's stdin **strictly in order** from a reorder buffer, **respecting
   backpressure** (`write()` returns false → wait for `'drain'`); workers pause when they get too far ahead.
   Without the drain wait, 4K renders die with EINVAL.
6. ffmpeg: `-f image2pipe -framerate fps -c:v mjpeg -i -` [+ `-ss from -i sound.wav`] →
   `libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart` [+ `-c:a aac -b:a 256k -shortest`].

| Command | Output |
| --- | --- |
| `pnpm render` | `out/video.mp4` at stage size |
| `pnpm render --height 720` / `--height 2160` | draft / 4K |
| `pnpm render --scene <id>` | `out/<id>.mp4`, that scene only |
| `pnpm render --from 2 --to 4.5` | a time range |
| `pnpm still 3.5` | `out/still-3.50.png` (`--height` applies) |
| `pnpm render --sheet 4` | `out/sheet.jpg`, 4 frames per second of film, 6 per row, left to right. Combine with `--from/--to` and `--height 540` (faster); black cells at the end are padding, not frames |
| `--crop x,y,w,h` | with `still` or `--sheet`: only that rectangle, in stage px, to look closely at one element |
| `pnpm render --remux` | new soundtrack onto the existing `out/video.mp4` (or `--out`), without redrawing |
| `--audio file`, `--no-sound`, `--crf n`, `--preset p`, `--workers n`, `--out path` | as named |

## Verifying your work

```
pnpm typecheck
pnpm check                     # prints the timeline; fails on fighting tweens or on frames that differ by seek order
pnpm still 3.5                 # look at it
pnpm render --sheet 4 --height 540
pnpm trace ".rows" y --from 0 --to 2     # one property on every frame
pnpm render --height 720       # draft
```

- **Stills and contact sheets show layout and content.** Render stills at the beats you changed and a
  sheet of the whole film, and read the images. Use `--crop` and `--from/--to` to see small things.
- **Motion bugs need numbers.** A jump that lasts one or two frames is invisible on a 4 fps sheet.
  `pnpm trace <selector> <prop>` reads a property (any GSAP property: `y`, `x`, `scale`, `opacity`…) on
  every frame of a range in sequence, then again in shuffled order. It prints the value range, the largest
  frame-to-frame steps and changes in speed (jerks) with their times, and any frame whose value depends on
  seek order. Run it before and after a fix and quote both.
- **`pnpm check` also tests scrub exactness:** it screenshots a sample of frames in order, then again in
  shuffled order, and fails if any frame differs. That catches impure `onFrame` hooks and state set
  outside the timeline.
- To compare against a reference: `ffmpeg -i ref.mp4 -i out/video.mp4 -filter_complex "[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack" -an out/compare.mp4`.
- If you start `pnpm dev` yourself, stop it by its PID. Never pattern-kill (`pkill vite`, `pkill node`):
  that can kill the person's own servers.

When something hiccups: run `pnpm check`; then `pnpm trace` the element; then look for a missing ease, a
`fromTo` without `immediateRender: false`, state changed outside the timeline, `Math.random`, or
measurement before fonts loaded.

When a request and the existing values disagree (the brief says "settles back", the code ends 40 px lower),
fix what was asked without changing the values, and point out the disagreement in your reply.

## Extensions

Not in the Appendix; build them as described when a film needs them. Each keeps the same rule: a pure
function of film time, reached through `seek`/`show`.

- **Media preload:** before `buildStage`, collect every image/video URL the storyboard references and
  await `img.decode()` / `loadeddata`, so measuring and the first frames are final. An `assets.ts` registry
  (names → URLs plus crop/zoom/tint treatments) keeps file names out of the storyboard.
- **Video (backgrounds, clips in scenes):** add `clip(src, parent, at, opts)` to `SceneCtx`. Each clip is a
  `<video>` that, in the preview, plays and re-seeks when it drifts more than 0.25 s; and in `show(t)` sets
  `currentTime` and awaits `seeked` plus `requestVideoFrameCallback`. The file **must be WebM with every
  frame a keyframe**, or seeking is slow and inexact:
  `ffmpeg -i in.mp4 -vf "scale=1920:1080,fps=25" -an -c:v libvpx-vp9 -g 1 -crf 30 -b:v 0 out.webm`.
- **Grain or any overlay:** a WebGL canvas above all scenes, drawn from `buildStage`'s `post(t)` hook,
  seeded from `floor(t * grainFps)` so the same frame always gets the same noise.
- **Recorded sound:** decode files with `OfflineAudioContext.decodeAudioData` and mix them into the
  synthesised buffer: one-shot samples per cue kind (rotate takes), stretches of a long recording for
  continuous cues (typing), and music with a level in dB measured over the part heard, fades, looping with
  a cross-faded seam, and `sync: { track, scene, offset }` that pins a moment in the music to a moment in a
  scene by id, so it survives retiming. Normalise if the sum peaks. Add `--audio` tracks the same way.
- **Procedural media:** a registry of builders that each create a DOM/canvas element and return
  `draw(t)`, a pure function of the time since it came on screen; any scene can host one via `onFrame`.
- **Canvas/WebGL films:** replace `el` in `SceneCtx` with `paint(draw(c, t), z)` (a 2D canvas painted every
  frame) and `three(scene, camera, update?, z)`; composite the layers into one render target, then a final
  fragment shader. Keep every post-process parameter on one shared object that scenes tween like anything
  else, so `pnpm check` covers it.

## Appendix: a complete minimal project

Write each block to the path in its heading, then:

```
pnpm install
pnpm exec playwright install chromium   # once per machine
pnpm typecheck && pnpm check && pnpm still 1 && pnpm render
```

That renders a short test film with sound to `out/video.mp4`. Then replace the example storyboard,
`theme` values and scene with the real film.

### `package.json`

```json
{
  "name": "film",
  "private": true,
  "type": "module",
  "engines": { "node": ">=20.11" },
  "scripts": {
    "dev": "vite",
    "render": "node scripts/render.mjs",
    "still": "node scripts/render.mjs --still",
    "check": "node scripts/check.mjs",
    "trace": "node scripts/trace.mjs",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "gsap": "^3.12.5"
  },
  "devDependencies": {
    "playwright": "^1.48.0",
    "typescript": "^5.6.0",
    "vite": "^5.4.0"
  }
}
```

### `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vite/client"],
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

### `vite.config.ts`

```ts
import { defineConfig } from 'vite'

// One port per film, so several can be previewed at once.
export default defineConfig({ server: { port: 5180 } })
```

### `.gitignore`

```
node_modules
out
```

### `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Film</title>
  </head>
  <body>
    <div id="viewport"><div id="stage"></div></div>
    <div id="ui"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

### `src/storyboard.ts`

```ts
import type { Scene } from './scenes'

export const video = { width: 1920, height: 1080, fps: 60 }

export const theme = {
  /** CSS custom properties set on #stage. PLACEHOLDERS: the film's own look goes here. */
  vars: {
    '--bg': '#000000',
    '--fg': '#ffffff',
    '--font': 'system-ui, sans-serif',
  } as Record<string, string>,
  /** Named eases (cubic-bezier control points). PLACEHOLDER: the film's own curves go here. */
  motion: { settle: '0.2, 0.8, 0.2, 1' } as Record<string, string>,
  /** Overall level of the synthesised sound, 0..1. */
  sound: { volume: 0.5 },
}

export const storyboard: Scene[] = [
  { id: 'first', type: 'rows', duration: 3, rows: ['First', 'Second', 'Third'] },
  { id: 'second', type: 'rows', duration: 2.5, overlap: 0.3, rows: ['Fourth'] },
]
```

### `src/scenes/rows.ts`

The example scene type from **Writing a scene type** above, verbatim.

### `src/scenes/index.ts`

```ts
import { rows, type RowsScene } from './rows'

interface SceneBase {
  id?: string
  duration?: number
  overlap?: number
  under?: boolean
}

export type Scene = SceneBase & (RowsScene /* | OtherScene */)
export type SceneType = Scene['type']
export const builders = { rows }
```

### `src/engine/dom.ts`

```ts
import type gsap from 'gsap'

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, parent?: HTMLElement, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text !== undefined) node.textContent = text
  parent?.appendChild(node)
  return node
}

/** Splits `text` into inline-block word spans inside `node` (spaces kept between them), for word-by-word moves. */
export function splitWords(node: HTMLElement, text: string): HTMLElement[] {
  node.textContent = ''
  const words = text.split(' ')
  return words.map((w, i) => {
    const span = el('span', 'word', node, w)
    span.style.display = 'inline-block'
    if (i < words.length - 1) node.appendChild(document.createTextNode(' '))
    return span
  })
}

/** Deterministic PRNG (mulberry32): never use Math.random in scenes, renders must be repeatable. */
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Visibility on the timeline. 'inherit', never 'visible', so nothing shows through a hidden scene. */
export const show = (tl: gsap.core.Timeline, target: gsap.TweenTarget, at: number) => tl.set(target, { visibility: 'inherit' }, at)
export const hide = (tl: gsap.core.Timeline, target: gsap.TweenTarget, at: number) => tl.set(target, { visibility: 'hidden' }, at)
```

### `src/engine/motion.ts`

```ts
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
gsap.registerPlugin(CustomEase)

export type Curve = (p: number) => number
export const curves: Record<string, Curve> = {}

/** `motion` maps ease names to cubic-bezier control points, e.g. { settle: '0.2, 0.8, 0.2, 1' }. */
export function registerMotion(motion: Record<string, string>) {
  for (const [name, points] of Object.entries(motion)) {
    CustomEase.create(name, points)
    const fn = gsap.parseEase(name)
    curves[name] = (p) => fn(Math.min(1, Math.max(0, p)))
  }
}
```

### `src/engine/sound.ts`

```ts
import { rng } from './dom'

/** Every kind of sound in the film. Add a kind here and a voice in `voices` below. */
export type SoundKind =
  | 'tick' // something small appearing
  | 'pop' // something landing; `pitch` in Hz

export interface SoundCue {
  /** Seconds, film time. */
  t: number
  kind: SoundKind
  /** −1 (left) … 1 (right). */
  pan?: number
  /** Relative loudness, 1 = the kind's normal level. */
  gain?: number
  dur?: number
  pitch?: number
}

export interface Sound {
  l: Float32Array
  r: Float32Array
  sampleRate: number
}

const SR = 48000

/** Renders the cues to a stereo buffer. Pure: the same cues always give the same samples. */
export function synthesize(cues: SoundCue[], duration: number, opts: { volume?: number } = {}): Sound {
  const n = Math.ceil(duration * SR)
  const l = new Float32Array(n)
  const r = new Float32Array(n)
  const rand = rng(1)
  const vol = opts.volume ?? 0.5
  const put = (i: number, s: number, pan: number) => {
    if (i < 0 || i >= n) return
    const a = ((Math.min(1, Math.max(-1, pan)) + 1) * Math.PI) / 4
    l[i] += s * Math.cos(a)
    r[i] += s * Math.sin(a)
  }
  // PLACEHOLDER voices: they prove the pipeline. The film's sound design replaces them.
  const voices: Record<SoundKind, (c: SoundCue, i0: number, g: number, pan: number) => void> = {
    tick: (_, i0, g, pan) => {
      for (let k = 0; k < 0.012 * SR; k++) put(i0 + k, (rand() * 2 - 1) * Math.exp(-k / (0.002 * SR)) * g, pan)
    },
    pop: (c, i0, g, pan) => {
      const f = c.pitch ?? 660
      for (let k = 0; k < 0.08 * SR; k++) put(i0 + k, Math.sin((2 * Math.PI * f * k) / SR) * Math.exp(-k / (0.015 * SR)) * g * 0.6, pan)
    },
  }
  for (const c of cues) voices[c.kind](c, Math.round(c.t * SR), vol * (c.gain ?? 1), c.pan ?? 0)
  return { l, r, sampleRate: SR }
}

/** 16-bit stereo WAV, base64, for the renderer. */
export function wavBase64(s: Sound): string {
  const n = s.l.length
  const v = new DataView(new ArrayBuffer(44 + n * 4))
  const text = (o: number, str: string) => [...str].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)))
  text(0, 'RIFF')
  v.setUint32(4, 36 + n * 4, true)
  text(8, 'WAVEfmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 2, true)
  v.setUint32(24, s.sampleRate, true)
  v.setUint32(28, s.sampleRate * 4, true)
  v.setUint16(32, 4, true)
  v.setUint16(34, 16, true)
  text(36, 'data')
  v.setUint32(40, n * 4, true)
  const pcm = (x: number) => Math.round(Math.max(-1, Math.min(1, x)) * 32767)
  for (let i = 0; i < n; i++) {
    v.setInt16(44 + i * 4, pcm(s.l[i]), true)
    v.setInt16(46 + i * 4, pcm(s.r[i]), true)
  }
  const bytes = new Uint8Array(v.buffer)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}
```

### `src/engine/stage.ts`

```ts
import gsap from 'gsap'
import { el } from './dom'
import type { SoundCue, SoundKind } from './sound'
import { builders, type Scene, type SceneType } from '../scenes'

export interface SceneCtx {
  el: HTMLElement
  tl: gsap.core.Timeline
  dur: number
  W: number
  H: number
  onFrame(fn: (t: number) => void): void
  cue(kind: SoundKind, t: number, opts?: Omit<SoundCue, 't' | 'kind'>): void
}
export interface SceneInfo { id: string; type: SceneType; start: number; end: number }
export interface Stage { master: gsap.core.Timeline; duration: number; scenes: SceneInfo[]; cues: SoundCue[]; seek(t: number): void }

const NOT_PROPS = new Set(['duration', 'ease', 'delay', 'immediateRender', 'overwrite', 'stagger', 'startAt', 'data', 'id', 'transformOrigin', 'parent', 'keyframes'])

/** Tweens animating the same property of the same target at the same time (they fight: a jump). */
export function findOverlaps(master: gsap.core.Timeline, scenes: SceneInfo[]): string[] {
  const byTarget = new Map<object, { prop: string; start: number; end: number }[]>()
  for (const child of master.getChildren(true, true, false)) {
    const tween = child as gsap.core.Tween
    if (tween.duration() <= 0) continue
    let start = tween.startTime()
    for (let p = tween.parent; p && p !== master; p = p.parent) start += p.startTime()
    const vars = tween.vars as Record<string, unknown>
    const props = Object.keys(vars)
      .filter((k) => !NOT_PROPS.has(k) && !k.startsWith('on'))
      .flatMap((k) => (k === 'attr' ? Object.keys(vars.attr as object).map((a) => `attr.${a}`) : [k]))
    // Keyframe tweens animate every property named in their keyframes.
    if (Array.isArray(vars.keyframes)) for (const kf of vars.keyframes as Record<string, unknown>[]) for (const k of Object.keys(kf)) if (!NOT_PROPS.has(k) && !props.includes(k)) props.push(k)
    for (const target of tween.targets()) {
      const list = byTarget.get(target as object) ?? []
      for (const prop of props) list.push({ prop, start, end: start + tween.duration() })
      byTarget.set(target as object, list)
    }
  }
  const out: string[] = []
  for (const [target, list] of byTarget) {
    list.sort((a, b) => a.start - b.start)
    for (let i = 0; i < list.length; i++) {
      const clash = list.slice(i + 1).find((o) => o.prop === list[i].prop && o.start < list[i].end - 0.02)
      if (!clash) continue
      const node = target as HTMLElement
      const scene = scenes.find((s) => clash.start >= s.start && clash.start < s.end)
      out.push(`${scene?.id ?? '?'}  <${node.tagName?.toLowerCase()} class="${node.className}">  ${clash.prop}: ${list[i].start.toFixed(2)}–${list[i].end.toFixed(2)}s overlaps ${clash.start.toFixed(2)}–${clash.end.toFixed(2)}s`)
    }
  }
  return out
}

/** `post` runs after every frame with film time, for film-wide layers such as grain. */
export function buildStage(root: HTMLElement, storyboard: Scene[], W: number, H: number, post?: (t: number) => void): Stage {
  const master = gsap.timeline({ paused: true })
  const scenes: SceneInfo[] = []
  const cues: SoundCue[] = []
  const hooks: { start: number; end: number; fn: (t: number) => void }[] = []
  let cursor = 0

  storyboard.forEach((cfg, i) => {
    const builder = builders[cfg.type] as { duration?(c: Scene): number; build(ctx: SceneCtx, c: Scene): void }
    const dur = cfg.duration ?? builder.duration?.(cfg)
    if (dur === undefined) throw new Error(`Scene #${i} (${cfg.type}) needs a duration`)
    const start = Math.max(0, cursor - (cfg.overlap ?? 0))
    const end = start + dur
    const id = cfg.id ?? `${cfg.type}-${i}`
    const node = el('div', `scene scene-${cfg.type}`, root)
    node.dataset.id = id
    // Later scenes sit on top, unless a scene asks to slip in under the one before it.
    node.style.zIndex = String(10 + (cfg.under ? 2 * i - 3 : 2 * i))
    const tl = gsap.timeline()
    builder.build(
      {
        el: node, tl, dur, W, H,
        onFrame: (fn) => hooks.push({ start, end, fn }),
        cue: (kind, t, opts) => cues.push({ ...opts, kind, t: start + t }),
      },
      cfg,
    )
    if (start === 0) node.style.visibility = 'visible'
    else master.set(node, { visibility: 'visible' }, start)
    master.add(tl, start)
    if (i < storyboard.length - 1) master.set(node, { visibility: 'hidden' }, end)
    scenes.push({ id, type: cfg.type, start, end })
    cursor = end
  })
  master.set({}, {}, cursor)

  const runHooks = () => {
    const t = master.time()
    for (const h of hooks) if (t >= h.start && t <= h.end) h.fn(t - h.start)
    post?.(t)
  }
  master.eventCallback('onUpdate', runHooks)
  const seek = (t: number) => {
    master.pause()
    master.time(Math.min(Math.max(t, 0), cursor))
    runHooks()
  }
  // Warm-up: initialise every tween in order so seeking to any frame is exact.
  master.progress(1).progress(0)
  seek(0)
  return { master, duration: cursor, scenes, cues, seek }
}
```

### `src/main.ts`

```ts
import './style.css'
import gsap from 'gsap'
import { el } from './engine/dom'
import { registerMotion } from './engine/motion'
import { synthesize, wavBase64, type Sound } from './engine/sound'
import { buildStage, findOverlaps, type Stage } from './engine/stage'
import { storyboard, theme, video } from './storyboard'

declare global {
  interface Window {
    /** Driven by scripts/render.mjs, check.mjs and trace.mjs. */
    __video?: {
      duration: number; fps: number; width: number; height: number
      scenes: Stage['scenes']; cues: Stage['cues']
      seek(t: number): void
      show(t: number): Promise<void>
      overlaps(): string[]
      get(selector: string, prop: string): number
      wav(): Promise<string>
    }
  }
}

const stageEl = document.getElementById('stage')!
const viewport = document.getElementById('viewport')!

async function boot() {
  const { width: W, height: H, fps } = video
  Object.assign(stageEl.style, { width: `${W}px`, height: `${H}px` })
  for (const [name, value] of Object.entries(theme.vars)) stageEl.style.setProperty(name, value)
  // Scenes measure text while building, so every declared face must be loaded first.
  await Promise.all([...document.fonts].map((f) => f.load().catch(() => undefined)))
  await document.fonts.ready
  registerMotion(theme.motion)
  const stage = buildStage(stageEl, storyboard, W, H)
  window.__video = {
    duration: stage.duration, fps, width: W, height: H, scenes: stage.scenes, cues: stage.cues,
    seek: stage.seek,
    // `seek` plus waiting for anything asynchronous (video elements) to reach that exact frame.
    show: async (t) => stage.seek(t),
    overlaps: () => findOverlaps(stage.master, stage.scenes),
    get: (selector, prop) => {
      const node = stageEl.querySelector(selector)
      return node ? Number(gsap.getProperty(node, prop)) : NaN
    },
    wav: async () => (stage.cues.length ? wavBase64(soundtrack(stage)) : ''),
  }
  for (const c of window.__video.overlaps()) console.warn('Overlapping tweens:', c)
  if (new URLSearchParams(location.search).has('render')) return void document.body.classList.add('render')
  player(stage)
}

let track: Sound | undefined
const soundtrack = (stage: Stage) => (track ??= synthesize(stage.cues, stage.duration, theme.sound))

function player(stage: Stage) {
  const { master, duration, scenes } = stage
  const { width: W, height: H, fps } = video
  const fit = () => {
    const s = Math.min(viewport.clientWidth / W, viewport.clientHeight / H)
    stageEl.style.transform = `translate(${(viewport.clientWidth - W * s) / 2}px, ${(viewport.clientHeight - H * s) / 2}px) scale(${s})`
  }
  addEventListener('resize', fit)
  fit()

  // Sound: one buffer, started at the playhead (plus the output device's latency) whenever playback starts or jumps.
  let muted = localStorage.getItem('muted') === '1'
  let audio: AudioContext | undefined
  let buffer: AudioBuffer | undefined
  let source: AudioBufferSourceNode | undefined
  let started = { film: 0, clock: 0 }
  const quiet = () => {
    source?.stop()
    source = undefined
  }
  const sound = () => {
    quiet()
    if (muted || master.paused() || !stage.cues.length) return
    audio ??= new AudioContext()
    void audio.resume()
    if (!buffer) {
      const s = soundtrack(stage)
      buffer = audio.createBuffer(2, s.l.length, s.sampleRate)
      buffer.getChannelData(0).set(s.l)
      buffer.getChannelData(1).set(s.r)
    }
    source = audio.createBufferSource()
    source.buffer = buffer
    source.connect(audio.destination)
    const latency = (audio.outputLatency || 0) + (audio.baseLatency || 0)
    const film = master.time()
    source.start(0, Math.min(Math.max(0, film + latency), duration - 0.01))
    started = { film, clock: audio.currentTime }
  }

  const ui = document.getElementById('ui')!
  const row = el('div', 'row', ui)
  const playBtn = el('button', '', row, 'play')
  const time = el('span', '', row)
  const hint = el('span', '', row)
  const track = el('div', 'track', ui)
  const segs = scenes.map((s) => {
    const seg = el('div', 'seg', track, s.id)
    Object.assign(seg.style, { left: `${(s.start / duration) * 100}%`, width: `${((s.end - s.start) / duration) * 100}%` })
    return seg
  })
  const head = el('div', 'head', track)
  let loop: { start: number; end: number } | undefined
  const setHint = () => (hint.textContent = `space play · ←/→ frame · shift+←/→ 1s · [ / ] scene · L loop${loop ? ' (on)' : ''} · M sound ${muted ? 'off' : 'on'}`)
  setHint()

  const seek = (t: number) => {
    stage.seek(Math.min(Math.max(t, 0), duration))
    if (source) sound()
  }
  gsap.ticker.add(() => {
    if (loop && !master.paused() && master.time() >= loop.end - 1e-3) {
      master.time(loop.start)
      sound()
    }
    if (source && master.paused()) quiet()
    // Picture and sound run on different clocks: re-align if they drift apart.
    if (source && audio && Math.abs(started.film + (audio.currentTime - started.clock) - master.time()) > 0.06) sound()
    const t = master.time()
    time.textContent = `${t.toFixed(2)} / ${duration.toFixed(2)}s  f${Math.round(t * fps)}`
    head.style.left = `${(t / duration) * 100}%`
    scenes.forEach((s, i) => segs[i].classList.toggle('on', t >= s.start && t < s.end))
    playBtn.textContent = master.paused() ? 'play' : 'pause'
    sessionStorage.setItem('t', String(t))
  })
  const toggle = () => {
    if (!master.paused()) return void master.pause()
    if (master.time() >= duration - 1e-3) stage.seek(0)
    master.play()
    sound()
  }
  playBtn.onclick = toggle
  const scrub = (e: PointerEvent) => {
    const r = track.getBoundingClientRect()
    seek(((e.clientX - r.left) / r.width) * duration)
  }
  track.onpointerdown = (e) => {
    track.setPointerCapture(e.pointerId)
    scrub(e)
    track.onpointermove = scrub
  }
  track.onpointerup = () => (track.onpointermove = null)
  addEventListener('keydown', (e) => {
    const t = master.time()
    const step = e.shiftKey ? 1 : 1 / fps
    const key = e.key.toLowerCase()
    if (e.key === ' ') toggle()
    else if (e.key === 'ArrowRight') seek(Math.round((t + step) * fps) / fps)
    else if (e.key === 'ArrowLeft') seek(Math.round((t - step) * fps) / fps)
    else if (e.key === ']') seek(scenes.find((s) => s.start > t + 1e-3)?.start ?? duration)
    else if (e.key === '[') seek([...scenes].reverse().find((s) => s.start < t - 0.2)?.start ?? 0)
    else if (key === 'l') {
      const s = scenes.find((s) => t >= s.start && t < s.end)
      loop = loop || !s ? undefined : { start: s.start, end: s.end }
      setHint()
    } else if (key === 'm') {
      muted = !muted
      localStorage.setItem('muted', muted ? '1' : '0')
      sound()
      setHint()
    } else return
    e.preventDefault()
  })
  // Saving a file reloads the page: come back to the same frame.
  seek(Number(sessionStorage.getItem('t') ?? 0))
}

boot()
```

### `src/style.css`

```css
/* Faces: declare every one here (files in public/assets/fonts), e.g.
   @font-face { font-family: 'Display'; src: url('/assets/fonts/Display.woff2') format('woff2'); font-weight: 100 900; font-display: block; } */

html, body { margin: 0; height: 100%; overflow: hidden; }
#viewport { position: absolute; inset: 0 0 84px 0; }
/* The film's background lives here, not on scenes, so overlapping scenes can cross-fade. */
#stage {
  position: absolute; left: 0; top: 0; transform-origin: 0 0; overflow: hidden;
  background: var(--bg); color: var(--fg); font-family: var(--font); line-height: 1.1;
}
body.render #viewport { inset: 0; }
body.render #ui { display: none; }
/* visibility, never display: hidden scenes must still lay out so they can be measured. */
.scene { position: absolute; inset: 0; overflow: hidden; visibility: hidden; }

/* Preview UI: a scrubber under the stage. */
#ui { position: absolute; left: 0; right: 0; bottom: 0; height: 84px; padding: 8px 12px; box-sizing: border-box; font: 12px ui-monospace, monospace; }
#ui .row { display: flex; gap: 16px; align-items: center; height: 28px; }
#ui .track { position: relative; height: 36px; cursor: pointer; }
#ui .seg { position: absolute; top: 0; bottom: 0; box-sizing: border-box; border: 1px solid; padding: 2px 4px; overflow: hidden; white-space: nowrap; opacity: 0.5; }
#ui .seg.on { opacity: 1; }
#ui .head { position: absolute; top: -4px; bottom: -4px; width: 2px; background: currentColor; pointer-events: none; }
```

### `scripts/lib.mjs`

```js
/** Shared by the scripts: a Vite server and a browser on the film, and the film's timeline as text. */
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { createServer } from 'vite'

export const root = resolve(import.meta.dirname, '..')

export async function openFilm(port) {
  // If the port is taken (another film rendering), Vite moves to the next free one.
  const server = await createServer({ root, logLevel: 'error', server: { port } })
  await server.listen()
  const url = `${server.resolvedUrls.local[0]}?render`
  const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }))
  const open = async (context) => {
    const page = await context.newPage()
    page.on('pageerror', (e) => console.error('\n[page error]', e.message))
    await page.goto(url)
    await page.waitForFunction(() => window.__video, null, { timeout: 60_000 })
    return page
  }
  const close = async () => {
    await browser.close()
    await server.close()
  }
  return { browser, open, close }
}

export const describe = (info) =>
  `Film: ${info.duration.toFixed(2)}s · ${Math.round(info.duration * info.fps)} frames @ ${info.fps}fps · ${info.width}×${info.height}\n` +
  info.scenes.map((s) => `  ${s.id.padEnd(20)} ${s.type.padEnd(14)} ${s.start.toFixed(2).padStart(7)} – ${s.end.toFixed(2).padStart(7)}s`).join('\n')

/** Frame times from `from` to `to` (seconds), at `fps`. */
export function frameTimes(from, to, fps) {
  const out = []
  for (let f = Math.round(from * fps); f < Math.round(to * fps); f++) out.push(f / fps)
  return out
}

/** Deterministic shuffle, so scrub tests are repeatable. */
export function shuffle(list, seed = 7) {
  const a = [...list]
  let s = seed
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648
    const j = s % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
```

### `scripts/render.mjs`

```js
#!/usr/bin/env node
/**
 *   pnpm render                      out/video.mp4 at stage size (--height 720 draft, 2160 4K)
 *   pnpm render --scene <id>         out/<id>.mp4      --from 2 --to 4.5   a time range
 *   pnpm still 3.5                   out/still-3.50.png
 *   pnpm render --sheet 4            out/sheet.jpg, 4 frames per second of film
 *   --crop x,y,w,h                   with still/sheet: only that rectangle, in stage px
 *   pnpm render --remux              new soundtrack onto out/video.mp4, no redraw
 *   --audio file · --no-sound · --crf 20 · --preset medium · --workers n · --out path
 */
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { describe, frameTimes, openFilm, root } from './lib.mjs'

const { values: arg, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string' }, height: { type: 'string' }, from: { type: 'string' }, to: { type: 'string' },
    scene: { type: 'string' }, still: { type: 'boolean' }, sheet: { type: 'string' }, crop: { type: 'string' },
    workers: { type: 'string' }, audio: { type: 'string' }, 'no-sound': { type: 'boolean' }, remux: { type: 'boolean' },
    crf: { type: 'string', default: '20' }, preset: { type: 'string', default: 'medium' },
  },
})
mkdirSync(resolve(root, 'out'), { recursive: true })
const film = await openFilm(5199)

try {
  const probe = await film.browser.newContext()
  const probePage = await film.open(probe)
  const info = await probePage.evaluate(() => {
    const { duration, fps, width, height, scenes } = window.__video
    return { duration, fps, width, height, scenes }
  })
  console.log(describe(info))
  let soundPath
  if (!arg.still && !arg.sheet && !arg.audio && !arg['no-sound']) {
    const wav = await probePage.evaluate(() => window.__video.wav())
    if (wav) writeFileSync((soundPath = resolve(root, 'out/sound.wav')), Buffer.from(wav, 'base64'))
  }
  await probe.close()

  if (arg.remux) {
    const audio = arg.audio ? resolve(arg.audio) : soundPath
    if (!audio) throw new Error('No soundtrack to remux: the film has no cues (or --no-sound was given)')
    const target = resolve(root, arg.out ?? 'out/video.mp4')
    const tmp = target.replace(/\.mp4$/, '.remux.mp4')
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', target, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', tmp])
    renameSync(tmp, target)
    console.log(`${target}  (new soundtrack)`)
    process.exit(0)
  }

  const context = await film.browser.newContext({
    viewport: { width: info.width, height: info.height },
    deviceScaleFactor: Number(arg.height ?? info.height) / info.height,
  })
  const [cx, cy, cw, ch] = arg.crop ? arg.crop.split(',').map(Number) : []
  const clip = arg.crop ? { x: cx, y: cy, width: cw, height: ch } : undefined
  const seekTo = (page, t) => page.evaluate((time) => window.__video.show(time), t)

  if (arg.still) {
    const t = Number(positionals[0] ?? 0)
    const page = await film.open(context)
    await seekTo(page, t)
    const path = resolve(root, arg.out ?? `out/still-${t.toFixed(2)}.png`)
    await page.screenshot({ path, clip })
    console.log(path)
  } else {
    let from = Number(arg.from ?? 0)
    let to = Number(arg.to ?? info.duration)
    if (arg.scene) {
      const s = info.scenes.find((s) => s.id === arg.scene)
      if (!s) throw new Error(`No scene "${arg.scene}". Scenes: ${info.scenes.map((s) => s.id).join(', ')}`)
      ;[from, to] = [s.start, s.end]
    }
    // A contact sheet samples sparsely; a video renders every frame.
    const fps = Number(arg.sheet ?? info.fps)
    const frames = frameTimes(from, to, fps)
    const out = resolve(root, arg.out ?? (arg.sheet ? 'out/sheet.jpg' : arg.scene ? `out/${arg.scene}.mp4` : 'out/video.mp4'))
    const input = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-']
    const audio = arg.audio ? resolve(arg.audio) : soundPath
    const cols = 6
    const ffArgs = arg.sheet
      ? [...input, '-vf', `scale=480:-1,tile=${cols}x${Math.ceil(frames.length / cols)}:padding=4`, '-frames:v', '1', '-q:v', '3', out]
      : [
          ...input,
          ...(audio ? ['-ss', String(from), '-i', audio] : []),
          '-c:v', 'libx264', '-preset', arg.preset, '-crf', arg.crf, '-pix_fmt', 'yuv420p',
          '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-movflags', '+faststart',
          ...(audio ? ['-c:a', 'aac', '-b:a', '256k', '-shortest'] : []),
          out,
        ]
    const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] })
    const ffDone = new Promise((res, rej) => ff.on('close', (c) => (c ? rej(new Error(`ffmpeg exited ${c}`)) : res())))

    const workers = Math.min(Number(arg.workers ?? Math.max(2, Math.floor(availableParallelism() / 2))), frames.length)
    const pages = await Promise.all(Array.from({ length: workers }, () => film.open(context)))
    const started = Date.now()
    const ready = new Map()
    let next = 0
    let written = 0
    let flushing = false
    let reported = 0
    // Frames go to ffmpeg strictly in order, and only as fast as it takes them: otherwise 4K renders overflow the pipe (EINVAL).
    const flush = async () => {
      if (flushing) return
      flushing = true
      while (ready.has(written)) {
        const ok = ff.stdin.write(ready.get(written))
        ready.delete(written++)
        if (!ok) await new Promise((r) => ff.stdin.once('drain', r))
      }
      flushing = false
      if (process.stdout.isTTY) process.stdout.write(`\r${written}/${frames.length} frames`)
      else if (written - reported >= frames.length / 10) console.log(`${(reported = written)}/${frames.length} frames`)
    }
    await Promise.all(
      pages.map(async (page) => {
        while (next < frames.length) {
          const i = next++
          while (i - written > workers * 8) await new Promise((r) => setTimeout(r, 4))
          await seekTo(page, frames[i])
          ready.set(i, await page.screenshot({ type: 'jpeg', quality: 96, clip }))
          await flush()
        }
      }),
    )
    while (ready.size) await flush()
    ff.stdin.end()
    await ffDone
    const what = arg.sheet ? `${frames.length} frames from ${from.toFixed(2)}s, ${(1 / fps).toFixed(2)}s apart, ${cols} per row` : `${frames.length} frames, ${(to - from).toFixed(2)}s${audio ? ', with sound' : ''}`
    console.log(`\n${out}  (${what}; ${((Date.now() - started) / 1000).toFixed(1)}s)`)
  }
} finally {
  await film.close()
}
```

### `scripts/check.mjs`

```js
#!/usr/bin/env node
/**
 * Run after any change to timing.   pnpm check
 *  1. Tweens fighting over one property of one element (the usual cause of a jump).
 *  2. Scrub exactness: a sample of frames screenshotted in order, then in shuffled order; any difference
 *     means some state depends on what was shown before (an impure onFrame hook, state set outside the timeline).
 */
import { describe, openFilm, shuffle } from './lib.mjs'

const film = await openFilm(5198)
let failed = false
try {
  const page = await film.open(await film.browser.newContext({ deviceScaleFactor: 0.5 }))
  const info = await page.evaluate(() => {
    const { duration, fps, width, height, scenes } = window.__video
    return { duration, fps, width, height, scenes }
  })
  console.log(describe(info))
  await page.setViewportSize({ width: info.width, height: info.height })

  const clashes = await page.evaluate(() => window.__video.overlaps())
  if (clashes.length) {
    failed = true
    console.log(`\n${clashes.length} overlapping tweens:\n` + clashes.map((c) => '  ' + c).join('\n'))
  } else console.log('\nNo overlapping tweens.')

  // Frames to compare: 40 spread over the film, plus the first and last frame of every scene.
  const last = Math.round(info.duration * info.fps) - 1
  const set = new Set(Array.from({ length: 40 }, (_, i) => Math.round((i / 39) * last)))
  for (const s of info.scenes) for (const f of [Math.round(s.start * info.fps), Math.round(s.end * info.fps) - 1]) set.add(Math.min(last, Math.max(0, f)))
  const frames = [...set].sort((a, b) => a - b)
  const shot = async (f) => {
    await page.evaluate((t) => window.__video.show(t), f / info.fps)
    return page.screenshot({ type: 'png' })
  }
  const inOrder = new Map()
  for (const f of frames) inOrder.set(f, await shot(f))
  const differ = []
  for (const f of shuffle(frames)) if (!(await shot(f)).equals(inOrder.get(f))) differ.push(f)
  if (differ.length) {
    failed = true
    console.log(`${differ.length} of ${frames.length} frames differ when seeked out of order: ` + differ.map((f) => `${(f / info.fps).toFixed(2)}s`).join(', '))
  } else console.log(`Scrub exact: ${frames.length} frames identical in and out of order.`)
} finally {
  await film.close()
}
process.exitCode = failed ? 1 : 0
```

### `scripts/trace.mjs`

```js
#!/usr/bin/env node
/**
 * One property of one element on every frame:   pnpm trace ".rows" y [--from 0 --to 2] [--all]
 * Any GSAP property works (x, y, scale, rotation, opacity, width…). Prints the range, the largest
 * frame-to-frame steps and changes of speed (jerks) with their times, and any frame whose value depends
 * on the order frames are seeked in. Use it to find a jump, and to prove a fix: run it before and after.
 */
import { parseArgs } from 'node:util'
import { frameTimes, openFilm, shuffle } from './lib.mjs'

const { values: arg, positionals } = parseArgs({ allowPositionals: true, options: { from: { type: 'string' }, to: { type: 'string' }, all: { type: 'boolean' } } })
const [selector, prop] = positionals
if (!selector || !prop) {
  console.error('usage: pnpm trace <selector> <prop> [--from s] [--to s] [--all]')
  process.exit(2)
}
const film = await openFilm(5197)
try {
  const page = await film.open(await film.browser.newContext())
  const { duration, fps } = await page.evaluate(() => ({ duration: window.__video.duration, fps: window.__video.fps }))
  const times = frameTimes(Number(arg.from ?? 0), Number(arg.to ?? duration), fps)
  const sample = (ts) => page.evaluate(({ ts, selector, prop }) => ts.map((t) => (window.__video.seek(t), window.__video.get(selector, prop))), { ts, selector, prop })
  const values = await sample(times)
  if (values.every(Number.isNaN)) throw new Error(`No element matches "${selector}"`)
  const order = shuffle(times.map((_, i) => i))
  const again = await sample(order.map((i) => times[i]))
  const mismatches = order.filter((i, k) => Math.abs(again[k] - values[i]) > 1e-6)

  const fmt = (v) => (Number.isNaN(v) ? 'NaN' : v.toFixed(3))
  const at = (i) => `${times[i].toFixed(3)}s`
  const steps = values.slice(1).map((v, i) => ({ i: i + 1, d: v - values[i] }))
  const jerks = values.slice(2).map((v, i) => ({ i: i + 1, d: v - 2 * values[i + 1] + values[i] }))
  const top = (list) => [...list].sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 5)
  const finite = values.filter((v) => !Number.isNaN(v))

  console.log(`${selector} ${prop}: ${times.length} frames ${at(0)}–${at(times.length - 1)}`)
  console.log(`  first ${fmt(values[0])} · last ${fmt(values.at(-1))} · min ${fmt(Math.min(...finite))} · max ${fmt(Math.max(...finite))}`)
  console.log('  largest steps (value change in one frame):')
  for (const s of top(steps)) console.log(`    ${at(s.i)}  ${fmt(values[s.i - 1])} → ${fmt(values[s.i])}  (${fmt(s.d)})`)
  console.log('  largest jerks (change of speed in one frame; a spike well above its neighbours is a jump or a kink):')
  for (const j of top(jerks)) console.log(`    ${at(j.i)}  ${fmt(j.d)}`)
  console.log(mismatches.length ? `  ${mismatches.length} frames depend on seek order, e.g. ${mismatches.slice(0, 5).map(at).join(', ')}` : '  Same value in and out of order on every frame.')
  if (arg.all) for (let i = 0; i < times.length; i++) console.log(`${at(i)}\t${fmt(values[i])}`)
} finally {
  await film.close()
}
```
