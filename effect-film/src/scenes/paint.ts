import type gsap from 'gsap'
import { steps } from '../storyboard.ts'

function smooth(x:number) {
  const u=Math.min(1,Math.max(0,x))
  return u*u*(3-2*u)
}
export function compose(c:CanvasRenderingContext2D,_mark:Path2D,tl:gsap.core.Timeline,dur:number,halftone=false) {
  const state={phase:0}
  tl.to(state,{phase:1,duration:dur,ease:'none'},0)
  let cursor=0
  const captions=steps.map(({kind,label,code,seconds})=>{
    const at=cursor
    cursor+=seconds
    const text={weight:0,shape:0,travel:0,clarity:0}
    const enter=kind==='provide'?.75:1
    const exit=kind==='layers'?1.2:.85
    tl.to(text,{weight:1,duration:.36,ease:'sine.inOut'},at)
      .to(text,{shape:1,duration:enter,ease:'sine.inOut'},at)
      .to(text,{travel:1,duration:seconds-1.25,ease:'power1.inOut'},at+.55)
      .to(text,{shape:0,duration:exit,ease:'sine.inOut'},cursor-exit)
      .to(text,{weight:0,duration:.32,ease:'sine.inOut'},cursor-.32)
    if(halftone){
      // The line comes into focus just after the shape settles. Let it soften
      // again before the next change of geometry, without a separate pulse.
      tl.to(text,{clarity:1,duration:enter+.74,ease:'sine.inOut'},at)
        .to(text,{clarity:0,duration:exit+.52,ease:'sine.inOut'},cursor-exit-.52)
    }
    return {text,label,code,kind,at,seconds}
  })
  function annotate(scene:typeof captions[number]){
    const {text:{weight},label,code,kind}=scene
    c.save()
    c.globalAlpha=weight
    c.fillStyle='#eee';c.textAlign='center';c.textBaseline='middle'
    c.font='500 30px Menlo, monospace'
    Array.from(label).forEach((ch,j)=>c.fillText(ch,(j-(label.length-1)/2)*21,-342))
    const start=label.length*10.5+30
    for(const side of [-1,1]){
      const rule=c.createLinearGradient(start*side,0,410*side,0)
      rule.addColorStop(0,'#666');rule.addColorStop(1,'#111')
      c.strokeStyle=rule;c.lineWidth=1.5;c.beginPath();c.moveTo(side*start,-342);c.lineTo(side*410,-342);c.stroke()
    }
    c.font='400 32px Menlo, monospace'
    const split=kind==='single'?code.indexOf('never'):code.indexOf('.')+1
    const end=kind==='single'?split+5:code.indexOf('(')
    let x=-c.measureText(code).width/2
    for(const [token,color] of [[code.slice(0,split),'#bbb'],[code.slice(split,end),'#fff'],[code.slice(end),'#bbb']]){
      const width=c.measureText(token).width
      c.fillStyle=color;c.fillText(token,x+width/2,342);x+=width
    }
    c.restore()
  }

  const extent=482, tau=2*Math.PI
  // Sample the continuous paths on a stationary print screen. Only dot weight
  // changes as the curves pass, so the grid never crawls along the animation.
  const pitch=10.4, cols=93, rows=53
  const screen=new Float32Array(cols*rows)
  const stops=halftone?Array.from({length:51},(_,i)=>i/50):[0,.24,.5,.76,1]
  // Both layers use the same moving boundary. Resolve from the middle out,
  // always leaving the ends of the curves on the CTA's dot grid.
  const resolution=(r:number,clarity:number)=>{
    const delay=.38*r/extent
    return smooth((clarity-delay)/.62)*(1-smooth((r-208)/224))
  }
  const dot=(i:number, count:number)=>(i-(count-1)/2)*pitch
  const sample=(x:number,y:number,alpha:number)=>{
    const col=Math.round(x/pitch)+(cols-1)/2
    const row=Math.round(y/pitch)+(rows-1)/2
    for(let b=Math.max(0,row-2);b<=Math.min(rows-1,row+2);b++){
      const dy=dot(b,rows)-y
      for(let a=Math.max(0,col-2);a<=Math.min(cols-1,col+2);a++){
        const dx=dot(a,cols)-x
        const power=1-(dx*dx+dy*dy)/210
        if(power>0) screen[b*cols+a]+=power*power*alpha
      }
    }
  }
  function printScreen(clarity:number){
    c.save()
    c.globalAlpha=.46
    c.fillStyle='#fff'
    c.beginPath()
    for(let i=0;i<screen.length;i++){
      const amount=screen[i]
      if(amount<.015)continue
      const x=dot(i%cols,cols),y=dot(Math.floor(i/cols),rows)
      const line=resolution(Math.abs(x),clarity)
      if(line===1)continue
      // Modulate area, not diameter, to keep brightness even as dots shrink.
      const radius=3.25*Math.sqrt((1-Math.exp(-amount*.65))*(1-line))
      c.moveTo(x+radius,y)
      c.arc(x,y,radius,0,tau)
    }
    c.fill()
    c.restore()
  }
  return (time:number)=>{
    const t=state.phase===1?0:state.phase
    const scene=captions.reduce((active,s)=>time%dur>=s.at?s:active,captions[0])
    const {kind,text:{shape,travel,clarity}}=scene
    const local=time%dur-scene.at
    c.save();c.fillStyle='#000';c.fillRect(0,0,1600,900)
    c.translate(800,450);c.lineJoin='round';c.lineCap='round'
    const glow=c.createRadialGradient(0,0,5,0,0,385)
    glow.addColorStop(0,'#141414');glow.addColorStop(1,'#000')
    c.fillStyle=glow;c.fillRect(-390,-390,780,780)
    if(halftone)screen.fill(0)
    // Keep the nine anchors fixed so the SVG continues seamlessly.
    for(let n=-4;n<=4;n++){
      const lane=(n+4)%3-1, group=Math.floor((n+4)/3)-1
      const core=kind==='fork'?lane===0:kind==='layers'?Math.abs(n)%2===1:n===0
      const fade=c.createLinearGradient(-extent,0,extent,0)
      const strength=.54+shape*(core ? .38 : -.08)
      const taper=kind==='single'&&!core?1-shape:1
      const shoulder=.52*extent
      const weight=(r:number)=>r<shoulder
        ? (strength+(.39-strength)*(r/shoulder))*taper
        : .39*taper+(.19-.39*taper)*(r-shoulder)/(extent-shoulder)
      // A faint continuous stroke under the dots keeps motion legible at phone size.
      for(const stop of stops){
        const r=Math.abs(stop*2-1)*extent
        const opacity=halftone ? .16+.84*resolution(r,clarity) : 1
        fade.addColorStop(stop,'rgba(255,255,255,'+(weight(r)*opacity)+')')
      }
      const points:[number,number][]=[]
      for(let x=-extent;x<=extent;x+=4){
        const r=Math.abs(x)
        const base=28*n+81*Math.sin(tau*(x/825-2*t)+n*.48)+34*Math.sin(tau*(x/1140-4*t)-n*.20)+lane*5
        let dx=0, y=0, bound=175
        switch(kind){
          case 'provide': {
            // The database layer and application feed one running program.
            const separation=1-smooth((x+180)/225)
            y=n*9+(n<0?-1:1)*separation*(91-29*smooth((local-1)/1.7))
            bound=240
            break
          }
          case 'resource': {
            // A resource lives only between the two ends of the scope.
            const lens=Math.max(0,1-(x/215)**2)
            y=n*(5+32*lens**1.5)
            bound=225
            break
          }
          case 'fork': // Three fibers fork at one point and rejoin at the other.
            y=(group*135+lane*11)*(1-smooth((r-128)/154))
            bound=282
            break
          case 'fallback': {
            // The original request ends early. The fallback route rejoins downstream.
            const branch=smooth((x+220)/150)*(1-smooth((x-70)/150))
            y=n*7+branch*(n<0?-91:91)
            bound=240
            break
          }
          case 'defect':
            // A failed config read terminates at the boundary, with no recovery branch.
            y=n*(9+29*smooth((x+220)/220))
            bound=240
            break
          case 'forever': {
            // Trace both lobes, returning to the crossing on every pass.
            const a=tau*(x+extent)/(2*extent)
            dx=(246+n*8)*Math.sin(a)-x
            y=(107+n*7)*Math.sin(2*a)

            break
          }
          case 'schedule': {
            // Three evenly spaced pulses, one activation per second.
            const distance=Math.min(Math.abs(x+202),r,Math.abs(x-202))
            y=n*10+61-151*Math.exp(-((distance/42)**2))
            bound=267
            break
          }
          case 'retry':  { // Each revolution returns to the failed operation.
            const a=tau*(x+268)/268
            const radius=89+n*6
            if(r<268){dx=radius*Math.sin(a);y=radius*Math.cos(a)-48+n*5}
            else y=radius-48+n*5
            bound=272
            break
          }
          case 'trace': { // Span boundaries enclose the measured work.
            const inside=1-smooth((r-179)/66)
            y=n*10-inside*(n<=0?108:-108)
            bound=245
            break
          }
          case 'count': // A single increment leaves the counter one step higher.
            y=n*12+93-186*smooth((x+44)/88)
            bound=220
            break
          case 'single': // One self-contained strand, with no side connections.
            y=99*Math.sin(x/107-tau*travel*.42)
            bound=188
            break
          default: {
            const tip=Math.sqrt(x*x+361)-19
            y=[-161,-148,12,25,38,86,99,151,164][n+4]+(n < -2 ? .56 : -.56)*tip
            bound=125
          }
        }
        const outer=n*52
        const wave=outer+(base-outer)*(1-smooth((r-125)/(extent-125)))
        const target=kind==="forever" ? y : outer+(y-outer)*(1-smooth((r-bound)/(extent-bound)))
        points.push([x+shape*dx,wave+(target-wave)*shape])
      }
      const line=(from:number,to:number)=>{
        c.beginPath()
        for(let j=from;j<=to;j++)c.lineTo(...points[j])
        c.stroke()
      }
      c.globalAlpha=1;c.strokeStyle=fade;c.lineWidth=1.95+shape*(core?.6:-.15)
      const stopped=kind==='defect' || (kind==='fallback' && n<0)
      const last=stopped?Math.round((points.length-1)*(1-.5*shape)):points.length-1
      if(halftone){
        const intensity=.8+shape*(core?.32:-.08)
        for(let j=0;j<=last;j++){
          const [px,py]=points[j], r=Math.abs(px)
          sample(px,py,weight(r)*intensity)
        }
        // Let disconnected ends recede into dots where a path ends early or
        // turns into a closed loop, rather than cutting off the SVG at the seam.
        if(stopped||kind==='forever'){
          for(let offset=0;offset<104;offset+=4){
            const alpha=.15*shape*(1-smooth(offset/104))
            sample(extent-offset,n*52,alpha)
            if(kind==='forever')sample(-extent+offset,n*52,alpha)
          }
        }
      }
      line(0,last)
      // Distance along the path also works for strokes traveling backwards around loops.
      const progress=kind==='forever'?(local/3.25)%1:
        kind==='defect'?travel*.68:
        kind==='schedule'?.5+(local-scene.seconds/2)*202/964:
        kind==='fallback'?(stopped ? travel*1.4 : smooth((local-2.4)/2.9)*1.2-.08):travel*1.25-.08
      const head=progress*(points.length-1)
      c.strokeStyle='#fff'
      for(let j=0;j<24;j++){
        const index=Math.floor(head)-j
        const at=kind==='forever'&&index<=0?index+last:index
        if(at<=0||at>last)continue
        c.globalAlpha=(kind==='single'&&!core ? 0 : shape)*(1-j/24)**2*(core?1:.49)
        c.lineWidth=core?3.5:2.4;line(at-1,at)
      }
    }
    if(halftone)printScreen(clarity)
    if(kind==='provide' || kind==='resource'){
      c.save();c.textAlign='center';c.font='26px Menlo, monospace';c.fillStyle='#eee'
      c.globalAlpha=shape
      if(kind==='provide'){
        c.fillText('app',-201,-160)
        c.fillText('db',-201,171)
      } else {
        c.globalAlpha=shape*(.55+.45*smooth((travel-.23)/.08))
        c.fillText('open',-215,-67)
        c.globalAlpha=shape*(.55+.45*smooth((travel-.66)/.08))
        c.fillText('close',215,-67)
      }
      c.restore()
    }
    if(kind==='defect'){
      c.save();c.globalAlpha=shape
      c.strokeStyle='#bbb';c.lineWidth=2
      c.beginPath();c.moveTo(0,-174);c.lineTo(0,174);c.stroke()
      c.font='27px Menlo, monospace';c.fillStyle='#eee';c.textAlign='left'
      c.globalAlpha=shape*smooth((travel-.68)/.1)
      c.fillText('defect',36,9);c.restore()
    }
    if(kind==='fallback'){
      c.save();c.textAlign='center';c.font='26px Menlo, monospace';c.fillStyle='#eee'
      c.globalAlpha=shape*smooth((local-1.2)/.6);c.fillText('load',0,-157)
      c.globalAlpha=shape*smooth((local-2.5)/.6);c.fillText('cached',0,174)
      c.restore()
    }
    if(kind==='trace'){
      c.save();c.globalAlpha=shape
      c.setLineDash([3,8]);c.strokeStyle='#999';c.lineWidth=1.7
      for(const x of [-212,212]){c.beginPath();c.moveTo(x,-180);c.lineTo(x,180);c.stroke()}
      c.setLineDash([]);c.strokeStyle='#fff';c.lineWidth=3
      c.beginPath();c.moveTo(-212,0);c.lineTo(-212+424*travel,0);c.stroke()
      c.font='25px Menlo, monospace';c.textAlign='center';c.fillStyle='#ddd';c.fillText('checkout',0,-32)
      c.restore()
    }
    if(kind==='count'){
      c.globalAlpha=shape*smooth((travel-.42)/.24)
      c.fillStyle='#eee';c.font='34px Menlo, monospace';c.fillText('+1',111,-188)
    }
    annotate(scene)
    c.restore()
  }
}
