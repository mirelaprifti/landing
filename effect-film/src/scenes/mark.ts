import type { SceneCtx } from '../engine/stage'
import svg from '../effect.svg?raw'
import { compose } from './paint'
export const mark = {
  build({W,H,el,tl,onFrame,dur}:SceneCtx) {
    const canvas=document.createElement('canvas')
    canvas.width=W; canvas.height=H; el.append(canvas)
    const halftone = new URLSearchParams(location.search).get('hero') !== 'smooth'
    const draw=compose(canvas.getContext('2d')!, new Path2D(svg.match(/ d="([^"]+)"/)![1]),tl,dur,halftone)
    onFrame(draw)
  }
}
