'use client'

import { useState } from 'react'
import { STATUS_OPTIONS } from '@/lib/status'
import { updateStatus } from '@/app/tickets/actions'
import type { TicketStatus } from '@/lib/types'

export function StatusSelect({
  id,
  status,
  onStatusChange,
}: {
  id: number
  status: TicketStatus
  onStatusChange: (status: TicketStatus) => void
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <>
      <select
        value={status}
        disabled={pending}
        onChange={async (e) => {
          const next = e.target.value as TicketStatus
          const previous = status
          setError(null)
          onStatusChange(next)
          setPending(true)

          try {
            const result = await updateStatus(id, next)
            if (!result.ok) {
              onStatusChange(previous)
              setError(result.message)
            }
          } catch (cause) {
            onStatusChange(previous)
            setError(cause instanceof Error ? cause.message : 'Could not save the status. Please try again.')
          } finally {
            setPending(false)
          }
        }}
      >
        {STATUS_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {error && <span role="alert">{error}</span>}
    </>
  )
}
