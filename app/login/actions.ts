'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_EXPIRES_COOKIE,
  ACCESS_TOKEN_REFRESH_COOKIE,
  ACCESS_TOKEN_REFRESH_SKEW_MS,
  AUTH_COOKIE_OPTIONS,
  getApiBaseUrl,
  isTokenPair,
  REFRESH_TOKEN_COOKIE,
} from '@/lib/auth'

type LoginError = 'credentials' | 'unavailable'

function getSafeReturnTo(value: FormDataEntryValue | null) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) {
    return '/tickets'
  }

  try {
    const destination = new URL(value, 'http://localhost')
    if (
      destination.origin !== 'http://localhost' ||
      destination.pathname === '/login' ||
      destination.pathname === '/login/'
    ) {
      return '/tickets'
    }

    return `${destination.pathname}${destination.search}${destination.hash}`
  } catch {
    return '/tickets'
  }
}

function redirectToLogin(error: LoginError, returnTo: string): never {
  const params = new URLSearchParams({ error, returnTo })
  redirect(`/login?${params.toString()}`)
}

export async function login(formData: FormData) {
  const returnTo = getSafeReturnTo(formData.get('returnTo'))
  const email = formData.get('email')
  const password = formData.get('password')

  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    redirectToLogin('credentials', returnTo)
  }

  let response: Response
  try {
    response = await fetch(`${getApiBaseUrl()}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password }),
      cache: 'no-store',
    })
  } catch {
    redirectToLogin('unavailable', returnTo)
  }

  if (!response.ok) {
    redirectToLogin(response.status === 401 ? 'credentials' : 'unavailable', returnTo)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    redirectToLogin('unavailable', returnTo)
  }

  if (!isTokenPair(payload)) {
    redirectToLogin('unavailable', returnTo)
  }

  const cookieStore = await cookies()
  cookieStore.set(ACCESS_TOKEN_COOKIE, payload.accessToken, {
    ...AUTH_COOKIE_OPTIONS,
    maxAge: payload.expiresIn,
  })
  cookieStore.set(ACCESS_TOKEN_REFRESH_COOKIE, '1', {
    ...AUTH_COOKIE_OPTIONS,
    maxAge: Math.max(1, payload.expiresIn - Math.ceil(ACCESS_TOKEN_REFRESH_SKEW_MS / 1000)),
  })
  cookieStore.set(ACCESS_TOKEN_EXPIRES_COOKIE, '', { ...AUTH_COOKIE_OPTIONS, maxAge: 0 })
  cookieStore.set(REFRESH_TOKEN_COOKIE, payload.refreshToken, AUTH_COOKIE_OPTIONS)

  redirect(returnTo)
}
