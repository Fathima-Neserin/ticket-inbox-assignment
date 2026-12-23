import { NextResponse, type NextRequest } from 'next/server'
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_EXPIRES_COOKIE,
  ACCESS_TOKEN_REFRESH_COOKIE,
  ACCESS_TOKEN_REFRESH_SKEW_MS,
  AUTH_COOKIE_OPTIONS,
  REFRESH_TOKEN_COOKIE,
  RefreshTokenError,
  refreshTokenPair,
} from './lib/auth'

function loginRedirect(request: NextRequest, clearCookies = false) {
  const loginUrl = new URL('/login', request.url)
  loginUrl.searchParams.set(
    'returnTo',
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  )

  const response = NextResponse.redirect(loginUrl)
  if (clearCookies) {
    response.cookies.set(ACCESS_TOKEN_COOKIE, '', { ...AUTH_COOKIE_OPTIONS, maxAge: 0 })
    response.cookies.set(ACCESS_TOKEN_EXPIRES_COOKIE, '', { ...AUTH_COOKIE_OPTIONS, maxAge: 0 })
    response.cookies.set(ACCESS_TOKEN_REFRESH_COOKIE, '', { ...AUTH_COOKIE_OPTIONS, maxAge: 0 })
    response.cookies.set(REFRESH_TOKEN_COOKIE, '', { ...AUTH_COOKIE_OPTIONS, maxAge: 0 })
  }
  return response
}

function setTokenCookies(response: NextResponse, accessToken: string, refreshToken: string, expiresIn: number) {
  response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, {
    ...AUTH_COOKIE_OPTIONS,
    maxAge: expiresIn,
  })
  response.cookies.set(ACCESS_TOKEN_REFRESH_COOKIE, '1', {
    ...AUTH_COOKIE_OPTIONS,
    maxAge: Math.max(1, expiresIn - Math.ceil(ACCESS_TOKEN_REFRESH_SKEW_MS / 1000)),
  })
  response.cookies.set(ACCESS_TOKEN_EXPIRES_COOKIE, '', { ...AUTH_COOKIE_OPTIONS, maxAge: 0 })
  response.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, AUTH_COOKIE_OPTIONS)
}

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/login') {
    return NextResponse.next()
  }

  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value
  const shouldRefresh = !request.cookies.get(ACCESS_TOKEN_REFRESH_COOKIE)?.value
  if (!accessToken && !refreshToken) {
    return loginRedirect(request)
  }

  if (accessToken && !shouldRefresh) {
    return NextResponse.next()
  }

  if (!refreshToken) {
    return accessToken ? NextResponse.next() : loginRedirect(request, true)
  }

  return refreshTokenPair(refreshToken)
    .then((tokens) => {
      request.cookies.set(ACCESS_TOKEN_COOKIE, tokens.accessToken)
      request.cookies.set(ACCESS_TOKEN_REFRESH_COOKIE, '1')
      request.cookies.set(REFRESH_TOKEN_COOKIE, tokens.refreshToken)

      const response = NextResponse.next({ request: { headers: request.headers } })
      setTokenCookies(response, tokens.accessToken, tokens.refreshToken, tokens.expiresIn)
      return response
    })
    .catch((cause: unknown) => {
      if (cause instanceof RefreshTokenError && cause.status === 401) {
        return loginRedirect(request, true)
      }

      if (accessToken) {
        return NextResponse.next()
      }

      return NextResponse.json(
        { error: 'auth_refresh_unavailable', message: 'Session refresh failed. Please try again.' },
        { status: 503 },
      )
    })
}

export const config = {
  matcher: ['/((?!_next/|favicon.ico|robots.txt|sitemap.xml).*)'],
}
