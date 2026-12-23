'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Ticket } from '@/lib/types'
import { StatusSelect } from './StatusSelect'
import { StatusPill } from './StatusPill'

type Density = 'comfortable' | 'compact'

export function TicketTable({
  tickets,
  canChangeStatus,
}: {
  tickets: Ticket[]
  canChangeStatus: boolean
}) {
  const [density, setDensity] = useState<Density>('comfortable')

  useEffect(() => {
    const savedDensity = localStorage.getItem('density')
    if (savedDensity === 'comfortable' || savedDensity === 'compact') {
      setDensity(savedDensity)
    }
  }, [])

  function toggle() {
    const next = density === 'compact' ? 'comfortable' : 'compact'
    localStorage.setItem('density', next)
    setDensity(next)
  }

  return (
    <div className="card">
      <div className="toolbar" style={{ padding: 12, justifyContent: 'space-between' }}>
        <span className="muted">{tickets.length} tickets</span>
        <button onClick={toggle}>{density === 'compact' ? 'Comfortable view' : 'Compact view'}</button>
      </div>
      <table className={density}>
        <thead>
          <tr>
            <th>#</th>
            <th>Title</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            {canChangeStatus && <th>Change</th>}
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <TicketRow key={t.id} ticket={t} canChangeStatus={canChangeStatus} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TicketRow({ ticket, canChangeStatus }: { ticket: Ticket; canChangeStatus: boolean }) {
  const [status, setStatus] = useState(ticket.status)

  return (
    <tr>
      <td className="muted">{ticket.id}</td>
      <td><Link href={`/tickets/${ticket.id}`}>{ticket.title}</Link></td>
      <td>{ticket.category.name}</td>
      <td>{ticket.priority}</td>
      <td><StatusPill status={status} /></td>
      {canChangeStatus && (
        <td>
          <StatusSelect id={ticket.id} status={status} onStatusChange={setStatus} />
        </td>
      )}
    </tr>
  )
}
