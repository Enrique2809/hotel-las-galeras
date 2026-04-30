import { NextRequest, NextResponse } from 'next/server'

type Bucket = { count: number; resetAt: number }
const store = new Map<string, Bucket>()

const useUpstash = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)

async function upstashIncr(key: string, windowSec: number): Promise<{ count: number; ttl: number }> {
  const url = `${process.env.UPSTASH_REDIS_REST_URL}/pipeline`
  const body = JSON.stringify([
    ['INCR', key],
    ['EXPIRE', key, String(windowSec), 'NX'],
    ['TTL', key],
  ])
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body,
    cache: 'no-store',
  })
  const data = (await res.json()) as Array<{ result: number }>
  const count = data[0]?.result ?? 0
  const ttl = data[2]?.result ?? windowSec
  return { count, ttl: ttl > 0 ? ttl : windowSec }
}

function memoryIncr(key: string, windowSec: number): { count: number; ttl: number } {
  const now = Date.now()
  const bucket = store.get(key)
  if (!bucket || bucket.resetAt <= now) {
    const resetAt = now + windowSec * 1000
    store.set(key, { count: 1, resetAt })
    if (store.size > 5000) {
      for (const [k, b] of store) if (b.resetAt <= now) store.delete(k)
    }
    return { count: 1, ttl: windowSec }
  }
  bucket.count += 1
  return { count: bucket.count, ttl: Math.ceil((bucket.resetAt - now) / 1000) }
}

export function getClientIp(req: NextRequest | Request): string {
  const h = (req as NextRequest).headers ?? new Headers()
  const xff = h.get('x-forwarded-for')
  if (xff) return xff.split(',')[0]!.trim()
  return h.get('x-real-ip') ?? 'unknown'
}

export type RateLimitOpts = {
  key: string
  limit: number
  windowSec: number
}

export async function rateLimit(opts: RateLimitOpts): Promise<{ ok: boolean; remaining: number; retryAfter: number }> {
  const fullKey = `rl:${opts.key}`
  const { count, ttl } = useUpstash
    ? await upstashIncr(fullKey, opts.windowSec).catch(() => memoryIncr(fullKey, opts.windowSec))
    : memoryIncr(fullKey, opts.windowSec)

  const remaining = Math.max(0, opts.limit - count)
  const ok = count <= opts.limit
  return { ok, remaining, retryAfter: ttl }
}

export function rateLimitResponse(retryAfter: number) {
  return NextResponse.json(
    { error: 'Demasiadas solicitudes, intenta más tarde' },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } }
  )
}
