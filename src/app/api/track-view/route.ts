import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { createHash, randomUUID } from 'crypto';
import { decrypt } from '@/lib/server/security/jwt';
import { getClientIp, ipDedupKey } from '@/lib/server/security/ip';
import { viewTrackRateLimit } from '@/lib/rate-limit';
import { SITE_CONFIG } from '@/lib/config';
import { db, schema } from '@/lib/db';
import { eq } from 'drizzle-orm';

// A visitor counts once per profile, signed in or not. Each visit renews this, so regulars are never counted again.
// Bots are held off by the user agent, origin and per-address limits.
const REMEMBER_SECONDS = 400 * 24 * 60 * 60;
const VISITOR_COOKIE = 'aurabio_visitor';

const SITE_ORIGIN = new URL(SITE_CONFIG.url).origin;

const ALLOWED_ORIGINS = new Set([SITE_ORIGIN, SITE_ORIGIN.replace('://', '://www.')]);

const AUTOMATION_UA =
  /googlebot|bingbot|yandex|baiduspider|duckduckbot|slurp|facebookexternalhit|twitterbot|discordbot|telegrambot|curl|wget|python-requests|python-urllib|go-http|okhttp|axios|node-fetch|headlesschrome|phantomjs|selenium|puppeteer|playwright/i;

function isAllowedOrigin(origin: string): boolean {
  if (ALLOWED_ORIGINS.has(origin)) return true;
  return process.env.NODE_ENV !== 'production' && /^http:\/\/localhost(:\d+)?$/.test(origin);
}

function looksLikeRealBrowser(request: NextRequest): boolean {
  const userAgent = (request.headers.get('user-agent') || '').trim();
  if (!userAgent || AUTOMATION_UA.test(userAgent)) return false;

  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin') return false;

  const origin = request.headers.get('origin');
  // The page's own host counts too, so views work on test addresses.
  if (origin && !isAllowedOrigin(origin) && origin.replace(/^https?:\/\//, '') !== request.headers.get('host')) return false;

  return true;
}

function shortHash(input: string): string {
  return createHash('sha256').update(input).digest('hex').slice(0, 16);
}

async function profileExists(profileId: number): Promise<boolean> {
  const cacheKey = `profile_exists:${profileId}`;
  const cached = await redis.get(cacheKey);
  if (cached !== null) return cached === '1';

  const [row] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.id, profileId))
    .limit(1);

  const exists = !!row;
  await redis.set(cacheKey, exists ? '1' : '0', 'EX', exists ? 60 * 60 : 60 * 5);
  return exists;
}

export async function POST(request: NextRequest) {
  try {
    if (!looksLikeRealBrowser(request)) {
      return NextResponse.json({ success: true, message: 'Ignored' });
    }

    const contentType = (request.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      return NextResponse.json({ error: 'Unsupported Media Type' }, { status: 415 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }
    // Without a profile this is a visit to the site itself.
    const { profileId = null, fingerprint } = body;

    if (profileId !== null && (!Number.isInteger(profileId) || profileId < 1)) {
      return NextResponse.json({ error: 'Invalid profileId' }, { status: 400 });
    }

    const ip = getClientIp(request.headers);
    if (!ip) {
      return NextResponse.json({ success: true, message: 'Unidentified visitor ignored' });
    }

    const ipRate = await viewTrackRateLimit(ip);
    if (!ipRate.ok) {
      return NextResponse.json(
        { success: true, message: 'Too many views from this network' },
        { status: 429, headers: { 'Retry-After': String(ipRate.retryAfterSeconds) } },
      );
    }

    const sessionCookie = request.cookies.get('aurabio_session')?.value;
    let viewerId: number | null = null;
    if (sessionCookie) {
      const payload = await decrypt(sessionCookie);
      const id = Number(payload?.userId);
      if (Number.isInteger(id) && id > 0) viewerId = id;
    }
    if (viewerId !== null && viewerId === profileId) {
      return NextResponse.json({ success: true, message: 'Owner view ignored' });
    }

    if (profileId !== null && !(await profileExists(profileId))) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const userAgent = request.headers.get('user-agent') || '';
    const ipHash = shortHash(ipDedupKey(ip));

    const fingerprintHash =
      typeof fingerprint === 'string' && fingerprint.length > 0 && fingerprint.length <= 128
        ? shortHash(fingerprint)
        : null;

    const ua = userAgent.toLowerCase();
    let device = 'other';
    if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) {
      device = 'ios';
    } else if (ua.includes('android')) {
      device = 'android';
    } else if (ua.includes('windows')) {
      device = 'windows';
    } else if (ua.includes('macintosh') || ua.includes('mac os')) {
      device = 'mac';
    }

    const rawCountry = (request.headers.get('cf-ipcountry') || '').trim().toUpperCase();
    const country = /^[A-Z]{2}$/.test(rawCountry) && rawCountry !== 'XX' && rawCountry !== 'T1'
      ? rawCountry
      : '-';

    const known = request.cookies.get(VISITOR_COOKIE)?.value;
    const visitor = known && /^[0-9a-f-]{36}$/.test(known) ? known : randomUUID();
    const who = [`c:${visitor}`];
    // Phones of one model share a fingerprint, so it only means the same person on the same network.
    if (fingerprintHash) who.push(`fp:${fingerprintHash}:${ipHash}`);
    if (viewerId !== null) who.push(`u:${viewerId}`);

    const counted = await redis.trackView({
      who,
      ttl: REMEMBER_SECONDS,
      network: ipHash,
      profileId,
      device,
      country: country === '-' ? null : country,
    });

    const response = NextResponse.json({ success: true, counted });
    response.cookies.set(VISITOR_COOKIE, visitor, {
      httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: REMEMBER_SECONDS,
    });
    return response;

  } catch (error) {
    console.error('[views] Redis tracking failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
