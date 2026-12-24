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
