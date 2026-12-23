import 'server-only'

export const ACCESS_TOKEN_COOKIE = 'ticket_access_token'
export const REFRESH_TOKEN_COOKIE = 'ticket_refresh_token'
export const ACCESS_TOKEN_EXPIRES_COOKIE = 'ticket_access_expires_at'
export const ACCESS_TOKEN_REFRESH_COOKIE = 'ticket_access_token_refresh'
export const ACCESS_TOKEN_REFRESH_SKEW_MS = 10_000

export const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
}

export type TokenPair = {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export function isTokenPair(value: unknown): value is TokenPair {
  return (
    typeof value === 'object' &&
    value !== null &&
    'accessToken' in value &&
    typeof value.accessToken === 'string' &&
    'refreshToken' in value &&
    typeof value.refreshToken === 'string' &&
    'expiresIn' in value &&
    typeof value.expiresIn === 'number' &&
    Number.isInteger(value.expiresIn) &&
    value.expiresIn > 0
  )
}

export function getApiBaseUrl() {
  const apiUrl = process.env.API_URL
  if (!apiUrl) {
    throw new Error('API_URL is not configured')
  }
  return apiUrl.replace(/\/+$/, '')
}

export class RefreshTokenError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

async function requestTokenRefresh(refreshToken: string): Promise<TokenPair> {
  const response = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new RefreshTokenError(response.status, `Token refresh failed (${response.status})`)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new RefreshTokenError(502, 'The token refresh response was not valid JSON')
  }

  if (!isTokenPair(payload)) {
    throw new RefreshTokenError(502, 'The token refresh response was invalid')
  }

  return payload
}

const REFRESH_REUSE_WINDOW_MS = 60_000

type RefreshEntry = {
  promise: Promise<TokenPair>
}

const refreshEntries = new Map<string, RefreshEntry>()

// Requests arriving with the old cookie can still use the same rotated token pair.
export function refreshTokenPair(refreshToken: string): Promise<TokenPair> {
  const existing = refreshEntries.get(refreshToken)
  if (existing) {
    return existing.promise
  }

  const entry: RefreshEntry = {
    promise: requestTokenRefresh(refreshToken),
  }
  refreshEntries.set(refreshToken, entry)

  void entry.promise.then(
    () => {
      setTimeout(() => {
        if (refreshEntries.get(refreshToken) === entry) {
          refreshEntries.delete(refreshToken)
        }
      }, REFRESH_REUSE_WINDOW_MS)
    },
    () => {
      if (refreshEntries.get(refreshToken) === entry) {
        refreshEntries.delete(refreshToken)
      }
    },
  )

  return entry.promise
}
