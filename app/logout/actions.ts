'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_EXPIRES_COOKIE,
  ACCESS_TOKEN_REFRESH_COOKIE,
  AUTH_COOKIE_OPTIONS,
  getApiBaseUrl,
  REFRESH_TOKEN_COOKIE,
} from '@/lib/auth'

export async function logout() {
  const cookieStore = await cookies()
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value
  let logoutFailed = !refreshToken

  if (refreshToken) {
    try {
      const response = await fetch(`${getApiBaseUrl()}/auth/logout`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        cache: 'no-store',
      })
      logoutFailed = !response.ok
    } catch {
      logoutFailed = true
    }
  }

  cookieStore.set(ACCESS_TOKEN_COOKIE, '', { ...AUTH_COOKIE_OPTIONS, maxAge: 0 })
  cookieStore.set(ACCESS_TOKEN_EXPIRES_COOKIE, '', { ...AUTH_COOKIE_OPTIONS, maxAge: 0 })
  cookieStore.set(ACCESS_TOKEN_REFRESH_COOKIE, '', { ...AUTH_COOKIE_OPTIONS, maxAge: 0 })
  cookieStore.set(REFRESH_TOKEN_COOKIE, '', { ...AUTH_COOKIE_OPTIONS, maxAge: 0 })

  redirect(logoutFailed ? '/login?error=logout' : '/login')
}
