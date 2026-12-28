/**
 * One Durable Object class that stands in for Redis. A call runs without interruption, so each
 * method is atomic. It also hashes passwords, which needs more CPU time than a free Worker allows.
 */
import { DurableObject } from 'cloudflare:workers'
import bcrypt from 'bcryptjs'

type Value = string | Record<string, number> | string[] | number[]

export type Command =
  | ['get' | 'del' | 'ttl' | 'incr' | 'exists' | 'hgetall' | 'smembers' | 'ping', string?]
  | ['set', string, string, { seconds?: number; onlyNew?: boolean }?]
  | ['expire' | 'incrby', string, number]
  | ['hincrby', string, string, number]
  | ['sadd' | 'srem', string, string]
  | ['keys', string]

export class Store extends DurableObject {
  private locks = new Map<string, { owner: number; queue: (() => void)[] }>()
  private owners = 0

  constructor(ctx: DurableObjectState, env: unknown) {
    super(ctx, env as never)
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, expires INTEGER)')
  }

  private read(key: string): { value: Value; expires: number | null } | null {
    const row = this.ctx.storage.sql.exec('SELECT value, expires FROM kv WHERE key = ?', key).toArray()[0]
    if (!row) return null
    const expires = row.expires as number | null
    if (expires !== null && expires <= Date.now()) return null
    return { value: JSON.parse(row.value as string), expires }
  }

  private write(key: string, value: Value, expires: number | null) {
    this.ctx.storage.sql.exec(
      'INSERT INTO kv (key, value, expires) VALUES (?, ?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value, expires = excluded.expires',
      key, JSON.stringify(value), expires,
    )
    this.sweep()
  }

  private sweep() {
    if (Math.random() < 0.01) this.ctx.storage.sql.exec('DELETE FROM kv WHERE expires IS NOT NULL AND expires <= ?', Date.now())
  }

  private remove(key: string) {
    this.ctx.storage.sql.exec('DELETE FROM kv WHERE key = ?', key)
  }

  /* eslint-disable @typescript-eslint/no-explicit-any -- each command has its own value types */
  private one([name, key = '', a, b]: [string, string?, any?, any?]): any {
    const entry = key ? this.read(key) : null
    const expires = entry?.expires ?? null
    switch (name) {
      case 'ping': return 'PONG'
      case 'get': return entry ? entry.value : null
      case 'exists': return entry ? 1 : 0
      case 'del': this.remove(key); return entry ? 1 : 0
      case 'ttl': return !entry ? -2 : expires === null ? -1 : Math.ceil((expires - Date.now()) / 1000)
      case 'set':
        if (b?.onlyNew && entry) return null
        this.write(key, a, b?.seconds ? Date.now() + b.seconds * 1000 : null)
        return 'OK'
      case 'expire':
        if (entry) this.write(key, entry.value, Date.now() + a * 1000)
        return entry ? 1 : 0
      case 'incr':
      case 'incrby': {
        const next = Number(entry?.value ?? 0) + (name === 'incr' ? 1 : a)
        this.write(key, String(next), expires)
        return next
      }
      case 'hgetall': return entry?.value ?? {}
      case 'hincrby': {
        const hash = { ...(entry?.value as Record<string, number> | undefined) }
        hash[a] = (hash[a] ?? 0) + b
        this.write(key, hash, expires)
        return hash[a]
      }
      case 'smembers': return entry?.value ?? []
      case 'sadd':
      case 'srem': {
        const members = new Set((entry?.value as string[]) ?? [])
        if (name === 'sadd') members.add(a)
        else members.delete(a)
        this.write(key, [...members], expires)
        return 1
      }
      // `key` is a prefix here.
      case 'keys':
        return this.ctx.storage.sql
          .exec('SELECT key FROM kv WHERE substr(key, 1, ?) = ? AND (expires IS NULL OR expires > ?)', key.length, key, Date.now())
          .toArray().map((row) => row.key as string)
      default: throw new Error(`Unknown command ${name}`)
    }
  }

  command(commands: Command[]): any[] {
    return commands.map((c) => this.one(c as [string]))
  }
  /* eslint-enable @typescript-eslint/no-explicit-any */

  /** Sliding window: at most `max` recorded attempts per `windowMs`. */
  limit(key: string, windowMs: number, max: number, record: boolean): { ok: boolean; retryAfterSeconds: number } {
    const now = Date.now()
    const hits = ((this.read(key)?.value as number[]) ?? []).filter((at) => at > now - windowMs)
    if (hits.length >= max) return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000)) }
    if (record) this.write(key, [...hits, now], now + windowMs)
    return { ok: true, retryAfterSeconds: 0 }
  }

  /** Counts a visitor once. `who` holds every way to recognise them: one match is enough, and the rest are then remembered too. */
  private firstVisit(place: string, who: string[], ttl: number, network: string): boolean {
    const keys = who.map((id) => `v:${place}:${id}`)
    const seen = keys.some((key) => this.read(key))
    for (const key of keys) this.one(['set', key, '1', { seconds: ttl }])
    if (seen) return false
    // Someone inventing new visitors from one network gets this many a day.
    const cap = `v:${place}:net:${network}`
    const today = this.one(['incr', cap])
    if (today === 1) this.one(['expire', cap, 86400])
    return today <= 10
  }

  /** Counts a new visitor to the site and, on a profile, a view. False when they were already counted there. */
  trackView(view: { who: string[]; ttl: number; network: string; profileId: number | null; device: string; country: string | null }): boolean {
    if (this.firstVisit('site', view.who, view.ttl, view.network)) {
      this.one(['incr', 'site_visitors'])
      const day = `site_visitors:${new Date().toISOString().slice(0, 10)}`
      this.one(['incr', day])
      this.one(['expire', day, 2 * 86400])
    }
    if (view.profileId === null || !this.firstVisit(String(view.profileId), view.who, view.ttl, view.network)) return false
    const pending = `views_pending:${view.profileId}`
    this.one(['hincrby', pending, 'total', 1])
    this.one(['hincrby', pending, view.device, 1])
    this.one(['sadd', 'profiles_with_pending_views', String(view.profileId)])
    if (view.country) this.one(['hincrby', `views_country_pending:${view.profileId}`, view.country, 1])
    return true
  }

  releaseIfOwner(key: string, owner: string) {
    if (this.read(key)?.value === owner) this.remove(key)
  }

  async lock(name: string): Promise<number> {
    const owner = ++this.owners
    const held = this.locks.get(name)
    if (held) await new Promise<void>((resolve) => held.queue.push(resolve))
    const queue = this.locks.get(name)?.queue ?? []
    this.locks.set(name, { owner, queue })
    // A request that dies while holding the lock must not block the others for good.
    setTimeout(() => this.unlock(name, owner), 15_000)
    return owner
  }

  unlock(name: string, owner: number) {
    const held = this.locks.get(name)
    if (!held || held.owner !== owner) return
    const next = held.queue.shift()
    if (next) {
      held.owner = 0
      next()
    } else this.locks.delete(name)
  }

  hash(value: string, cost: number) {
    return bcrypt.hash(value, cost)
  }

  compare(value: string, hash: string) {
    return bcrypt.compare(value, hash.replace('$2y$', '$2a$'))
  }
}
