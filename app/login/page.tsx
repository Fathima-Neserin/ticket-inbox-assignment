import { Suspense } from 'react'
import { login } from './actions'

type LoginSearchParams = Promise<{
  error?: string | string[]
  returnTo?: string | string[]
}>

export default function LoginPage({ searchParams }: { searchParams: LoginSearchParams }) {
  return (
    <Suspense fallback={<p className="muted">Loading login form…</p>}>
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  )
}

async function LoginPageContent({ searchParams }: { searchParams: LoginSearchParams }) {
  const params = await searchParams
  const errorParam = params.error
  const error = Array.isArray(errorParam) ? errorParam[0] : errorParam
  const returnToParam = params.returnTo
  const returnTo = Array.isArray(returnToParam) ? returnToParam[0] : returnToParam
  const errorMessage =
    error === 'credentials'
      ? 'Email or password is incorrect.'
      : error === 'unavailable'
        ? 'Unable to log in right now. Please try again.'
        : error === 'logout'
          ? 'You were signed out here, but the API could not confirm logout.'
        : null

  return (
    <section className="card" style={{ maxWidth: 420, margin: '10vh auto', padding: 24 }}>
      <h1>Log in</h1>
      <form action={login} style={{ display: 'grid', gap: 12 }}>
        <input type="hidden" name="returnTo" value={returnTo ?? '/tickets'} />
        <label style={{ display: 'grid', gap: 4 }}>
          Email
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label style={{ display: 'grid', gap: 4 }}>
          Password
          <input type="password" name="password" autoComplete="current-password" required />
        </label>
        <button type="submit">Log in</button>
      </form>
      {errorMessage && (
        <p role="alert" style={{ color: '#b42318' }}>
          {errorMessage}
        </p>
      )}
    </section>
  )
}
