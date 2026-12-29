import type { Scene } from './scenes'
export const video = { width: 1600, height: 900, fps: 48 }
export const theme = {
  vars: {'--bg':'#000','--fg':'#fff','--font':'system-ui'} as Record<string,string>,
  motion: { settle: '0.2, 0.8, 0.2, 1' } as Record<string,string>,
  sound: {volume:0}
}
export const steps = [
  { kind:'provide', label:'DEPENDENCY INJECTION', code:'Effect.provide(app, db)', seconds:6 },
  { kind:'fork', label:'CONCURRENCY', code:'Effect.all(tasks, { concurrency: 3 })', seconds:5.5 },
  { kind:'resource', label:'RESOURCE MANAGEMENT', code:'Effect.acquireRelease(open, close)', seconds:6 },
  { kind:'trace', label:'OBSERVABILITY', code:'Effect.withSpan(checkout, "checkout")', seconds:6 },
  { kind:'fallback', label:'ERROR HANDLING', code:'Effect.orElse(load, () => cached)', seconds:6 },
  { kind:'defect', label:'ERROR TO DEFECT', code:'Effect.orDie(readConfig)', seconds:5.5 },
  { kind:'retry', label:'AUTOMATIC RETRIES', code:'Effect.retry(load, { times: 2 })', seconds:5.5 },
  { kind:'schedule', label:'SCHEDULING', code:'Schedule.spaced("1 second")', seconds:5 },
  { kind:'count', label:'TELEMETRY · METRICS', code:'Metric.increment(requests)', seconds:4.5 },
  { kind:'single', label:'NO REQUIRED SERVICES', code:'Effect.Effect<User, ApiError, never>', seconds:5.5 },
  { kind:'layers', label:'LAYER COMPOSITION', code:'Layer.mergeAll(db, cache, logger)', seconds:6 },
  { kind:'forever', label:'REPETITION', code:'Effect.forever(heartbeat)', seconds:6.5 }
] as const
export const duration = steps.reduce((sum,step)=>sum+step.seconds,0)
export const storyboard: Scene[] = [{id:'Cadence', type:'mark', duration}]
