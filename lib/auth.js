import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { headers } from 'next/headers'

const JWT_SECRET = process.env.JWT_SECRET || 'fintrack-secret'

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch {
    return null
  }
}

export async function getAuthUser() {
  // Try cookie first (browser)
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('token')?.value
    if (token) {
      const user = verifyToken(token)
      if (user) return user
    }
  } catch {}

  // Fallback: Authorization header (for API testing)
  try {
    const headerStore = await headers()
    const auth = headerStore.get('authorization')
    if (auth && auth.startsWith('Bearer ')) {
      const token = auth.slice(7)
      const user = verifyToken(token)
      if (user) return user
    }
  } catch {}

  return null
}
