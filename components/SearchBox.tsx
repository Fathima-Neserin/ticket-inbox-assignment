'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { Ticket } from '@/lib/types'

export function SearchBox() {
  const [q, setQ] = useState('')
  const [results, setResults] = useState<Ticket[]>([])
  const querySequence = useRef(0)

  useEffect(() => {
    if (!q) {
      setResults([])
      return
    }

    const sequence = querySequence.current
    const controller = new AbortController()

    fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Quick search failed (${res.status})`)
        return res.json()
      })
      .then((data) => {
        if (sequence === querySequence.current) {
          setResults(data.items ?? [])
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted && sequence === querySequence.current) {
          console.error('Quick search failed', error)
        }
      })

    return () => controller.abort()
  }, [q])

  return (
    <div className="search">
      <input
        value={q}
        onChange={(e) => {
          querySequence.current += 1
          setQ(e.target.value)
          setResults([])
        }}
        placeholder="Quick search…"
      />
      {results.length > 0 && (
        <ul className="results card">
          {results.map((t) => (
            <li key={t.id}>
              <Link href={`/tickets/${t.id}`}>{t.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
