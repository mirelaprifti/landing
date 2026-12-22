import {createCanvas,Path2D} from '@napi-rs/canvas'
import {gsap} from 'gsap'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import {compose} from '../src/scenes/paint.ts'
import {storyboard,video} from '../src/storyboard.ts'
import assert from 'node:assert/strict'
mkdirSync('out',{recursive:true})
const {width,height,fps}=video,dur=storyboard[0].duration
const halftone=process.argv.includes('--halftone')
const svg=readFileSync('src/effect.svg','utf8')
const canvas=createCanvas(width,height),tl=gsap.timeline({paused:true})
const draw=compose(canvas.getContext('2d'),new Path2D(svg.match(/ d="([^"]+)"/)[1]),tl,dur,halftone)
function frame(n){tl.time(n/fps); draw(n/fps); return canvas.data()}
const first=Buffer.from(frame(0))
for(const i of [25,75,120,165,223,277,320,400,465,525,572,648,750,904,1022,1120,1190,1300,1343,1500,1700,1890,fps*dur-1]){
 const ref=Buffer.from(frame(i)); frame(170); assert.ok(ref.equals(frame(i)))
}
assert.ok(first.equals(frame(fps*dur)),'loop seam')
console.log('Loop and seek checks passed')
const file=halftone?'out/Effect-Halftone':'out/Effect-Cadence'
const cropWidth=1080
if(halftone){
  const poster=createCanvas(cropWidth,height)
  frame(2*fps)
  poster.getContext('2d').drawImage(canvas,(cropWidth-width)/2,0)
  writeFileSync(file+'.png',poster.toBuffer('image/png'))
}
const args=['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',width+'x'+height,'-r',String(fps),'-i','-',
  ...(halftone?['-vf','crop='+cropWidth+':'+height,'-preset','veryfast','-threads','4']:[]),
  '-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',file+'.mp4']
const proc=spawn(ffmpeg.path,args,{stdio:['pipe','inherit','inherit']})
const done=once(proc,'exit')
for(let i=0;i<fps*dur;i++){
 const data=Buffer.from(frame(i))
 if(!proc.stdin.write(data)) await once(proc.stdin,'drain')
}
proc.stdin.end();assert.equal((await done)[0],0)
