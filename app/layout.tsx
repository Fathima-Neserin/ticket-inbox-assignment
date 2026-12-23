import type { Metadata } from 'next'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { Suspense } from 'react'
import { getCategories } from '@/lib/tickets'
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from '@/lib/auth'
import { getCurrentUser } from '@/lib/user'
import { InboxBadge } from '@/components/InboxBadge'
import { logout } from './logout/actions'
import './globals.css'

export const metadata: Metadata = { title: 'Ticket Inbox' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={<main className="main"><p className="muted">Loading…</p></main>}>
          <AuthenticatedShell>{children}</AuthenticatedShell>
        </Suspense>
      </body>
    </html>
  )
}

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const isLoggedIn =
    cookieStore.has(ACCESS_TOKEN_COOKIE) || cookieStore.has(REFRESH_TOKEN_COOKIE)

  if (!isLoggedIn) {
    return <main className="main">{children}</main>
  }

  const user = await getCurrentUser()

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">Ticket Inbox</div>
        <h2>Views</h2>
        <ul>
          <li>
            <Link href="/tickets">All tickets</Link> <InboxBadge />
          </li>
        </ul>
        <h2>Categories</h2>
        <Suspense fallback={<p className="muted">Loading…</p>}>
          <CategoryList />
        </Suspense>
        <h2>Signed in as</h2>
        <p className="muted">{user.name}</p>
        <form action={logout}>
          <button type="submit">Log out</button>
        </form>
      </aside>
      <main className="main">{children}</main>
    </div>
  )
}

async function CategoryList() {
  const { items } = await getCategories()
  return (
    <ul>
      {items.map((c) => (
        <li key={c.id} className="muted">{c.name}</li>
      ))}
    </ul>
  )
}
