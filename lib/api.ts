import 'server-only'

import { cookies } from 'next/headers'
import { ACCESS_TOKEN_COOKIE, getApiBaseUrl } from './auth'

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message)
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value
  if (!accessToken) {
    throw new ApiError(401, 'missing_token', 'A signed-in session is required')
  }

  const headers = new Headers(init.headers)
  if (!headers.has('content-type')) {
    headers.set('content-type', 'application/json')
  }
  headers.set('authorization', `Bearer ${accessToken}`)

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers,
    cache: 'no-store',
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new ApiError(res.status, body.error ?? 'unknown', body.message ?? res.statusText)
  }
  return res.json() as Promise<T>
}
