import { NextRequest, NextResponse } from 'next/server'
import { createClerkClient, verifyToken } from '@clerk/backend'
import { createSession } from '@/lib/auth/session'
import { createLoginTicket, TWO_FACTOR_TICKET_COOKIE, TWO_FACTOR_TICKET_TTL } from '@/lib/auth/two-factor'
import { sanitizeNextPath } from '@/lib/auth/redirect'
import { getUserById, upsertEmailUser } from '@/lib/features/users/db'
import { getClientIp } from '@/lib/server/security/ip'
import { discordOAuthRateLimit } from '@/lib/rate-limit'

/** Clerk proves who the visitor is; this site then starts its own session for the matching account. */
export async function POST(req: NextRequest) {
  const secretKey = process.env.CLERK_SECRET_KEY
  const token = req.headers.get('authorization')?.replace(/^Bearer /, '')
  if (!secretKey || !token) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 })

  const ip = getClientIp(req.headers)
  if (!(await discordOAuthRateLimit(ip)).ok) {
    return NextResponse.json({ error: 'Too many attempts. Try again in a few minutes.' }, { status: 429 })
  }

  let email: string
  try {
    // A token issued to a page on another site is refused.
    const { sub } = await verifyToken(token, { secretKey, authorizedParties: [req.nextUrl.origin] })
    const primary = (await createClerkClient({ secretKey }).users.getUser(sub)).primaryEmailAddress
    if (primary?.verification?.status !== 'verified') throw new Error('email not verified')
    email = primary.emailAddress
  } catch (err) {
    console.error('[auth/clerk] refused:', err)
    return NextResponse.json({ error: 'Sign in failed. Please try again.' }, { status: 401 })
  }

  const body = (await req.json().catch(() => ({}))) as { username?: string; next?: string }
  const userId = await upsertEmailUser(email, ip ?? undefined, body.username)

  if ((await getUserById(userId))?.twoFactorEnabledAt) {
    const response = NextResponse.json({ next: '/signin?2fa=1' })
    response.cookies.set(TWO_FACTOR_TICKET_COOKIE, await createLoginTicket(userId), {
      httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: TWO_FACTOR_TICKET_TTL,
    })
    return response
  }

  await createSession(userId)
  return NextResponse.json({ next: sanitizeNextPath(body.next ?? null) })
}
