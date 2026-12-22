import { JWTPayload, SignJWT, jwtVerify } from 'jose'

function getKey() {
  const secret = process.env.JWT_SECRET_KEY
  if (!secret) {
    throw new Error('JWT_SECRET_KEY is not set. Sessions cannot be secured without it.')
  }
  return new TextEncoder().encode(secret)
}

export async function encrypt(payload: JWTPayload, expiresAt: Date) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(getKey())
}

export async function decrypt(session = '') {
  // Outside the try: a missing secret must fail loudly, not look like a bad session.
  const key = getKey()
  try {
    const { payload } = await jwtVerify(session, key, {
      algorithms: ['HS256'],
    })
    return payload
  } catch {
    return undefined
  }
}
