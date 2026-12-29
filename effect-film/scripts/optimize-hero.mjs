import { createCanvas, loadImage } from '@napi-rs/canvas'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

// Run after exporting the halftone master. Keep the master out of the web build.
const input = 'out/Effect-Halftone.mp4'
const target = 'out/web/effect-halftone'
mkdirSync('out/web', { recursive: true })
const encode = args => execFileSync(ffmpeg.path, ['-loglevel', 'error', '-y', ...args])
if (!process.argv.includes('--stills-only')) {
  for (const width of [900, 720]) {
    encode(['-i', input, '-an', '-vf', `scale=${width}:-2:flags=lanczos`, '-c:v', 'libx264',
      '-preset', 'slow', '-threads', '4', '-pix_fmt', 'yuv420p', '-crf', '23',
      '-movflags', '+faststart', `${target}-${width}.mp4`])
  }
}

// Match the first frame while loading. Reduced motion gets the settled diagram.
for (const [name, seconds] of [['start', 0], ['still', 2]]) {
  const frame = encode(['-ss', String(seconds), '-i', input, '-frames:v', '1',
    '-vf', 'scale=900:-2:flags=lanczos', '-c:v', 'png', '-f', 'image2pipe', 'pipe:1'])
  const image = await loadImage(frame)
  const canvas = createCanvas(image.width, image.height)
  canvas.getContext('2d').drawImage(image, 0, 0)
  writeFileSync(`${target}-${name}.webp`, canvas.toBuffer('image/webp', 90))
}
