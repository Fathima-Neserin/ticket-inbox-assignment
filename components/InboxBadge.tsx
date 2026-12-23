'use client'

import { useEffect, useState } from 'react'

// Shows how many open tickets the team has. Refreshes every 15 seconds.
export function InboxBadge() {
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        const response = await fetch('/api/inbox-count', { cache: 'no-store' })
        if (!response.ok) {
          throw new Error(`Inbox count request failed (${response.status})`)
        }

        const data: unknown = await response.json()
        if (
          typeof data !== 'object' ||
          data === null ||
          !('open' in data) ||
          typeof data.open !== 'number'
        ) {
          throw new Error('Inbox count response was invalid')
        }

        if (active) setOpen(data.open)
      } catch (cause) {
        if (active) {
          console.error('Failed to load inbox count', cause)
          setOpen(null)
        }
      }
    }

    void load()
    const timer = setInterval(() => void load(), 15_000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  return <span className="pill">{open ?? '–'}</span>
}
