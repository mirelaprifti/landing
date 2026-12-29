import { Effect, Layer, Metric } from "effect"
interface ApiError { readonly _tag: "ApiError" }
interface User { readonly id: string }
declare const load: Effect.Effect<User, ApiError, never>
declare const tasks: ReadonlyArray<typeof load>
declare const checkout: Effect.Effect<void, ApiError>
declare const db: Layer.Layer<{db: string}>
declare const cache: Layer.Layer<{cache: string}>
declare const logger: Layer.Layer<{logger: string}>
const requests = Metric.counter("requests")
Effect.all(tasks, { concurrency: 3 })
Effect.retry(load, { times: 2 })
Effect.withSpan(checkout, "checkout")
Metric.increment(requests)
Layer.mergeAll(db, cache, logger)
import { Schedule } from "effect"
declare const cached: Effect.Effect<User>
Effect.orElse(load, () => cached)
Schedule.spaced("1 second")
declare const readConfig: Effect.Effect<string, Error>
declare const heartbeat: Effect.Effect<void>
Effect.orDie(readConfig)
Effect.forever(heartbeat)
declare const app: Effect.Effect<void, ApiError, {db: string}>
declare const open: Effect.Effect<{handle: number}, Error>
declare const close: (resource: {handle: number}) => Effect.Effect<void>
Effect.provide(app, db)
Effect.acquireRelease(open, close)
