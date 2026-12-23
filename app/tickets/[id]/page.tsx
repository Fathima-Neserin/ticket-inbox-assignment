import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ApiError } from '@/lib/api'
import { getRelatedTickets, getTicket } from '@/lib/tickets'
import { statusLabel } from '@/lib/status'
import { StatusPill } from '@/components/StatusPill'
import type { TicketDetail, TicketSummary } from '@/lib/types'

type RelatedResult = { items: TicketSummary[] } | null

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id: rawId } = await params
  const id = Number(rawId)
  if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id < 1) {
    notFound()
  }

  let ticket: TicketDetail
  try {
    ticket = await getTicket(id)
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 404) {
      notFound()
    }
    throw cause
  }

  const relatedPromise: Promise<RelatedResult> = getRelatedTickets(id).then(
    (result) => result,
    () => null,
  )

  return (
    <article>
      <Link href="/tickets">Back to tickets</Link>
      <section className="card ticket-detail">
        <h1>{ticket.title}</h1>
        <dl className="ticket-meta">
          <div>
            <dt>Status</dt>
            <dd><StatusPill status={ticket.status} /></dd>
          </div>
          <div>
            <dt>Priority</dt>
            <dd>{ticket.priority}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>{ticket.category.name}</dd>
          </div>
          <div>
            <dt>Assignee</dt>
            <dd>{ticket.assignee?.name ?? 'Unassigned'}</dd>
          </div>
        </dl>
        <h2>Description</h2>
        <p className="ticket-description">{ticket.description}</p>
      </section>
      <Suspense fallback={<p className="muted">Loading related tickets…</p>}>
        <RelatedTickets relatedPromise={relatedPromise} />
      </Suspense>
    </article>
  )
}

async function RelatedTickets({
  relatedPromise,
}: {
  relatedPromise: Promise<RelatedResult>
}) {
  const related = await relatedPromise

  return (
    <section className="ticket-detail">
      <h2>Related tickets</h2>
      {related === null ? (
        <p role="alert">Related tickets could not be loaded.</p>
      ) : related.items.length === 0 ? (
        <p className="muted">No related tickets.</p>
      ) : (
        <ul>
          {related.items.map((item) => (
            <li key={item.id}>
              <Link href={`/tickets/${item.id}`}>{item.title}</Link>
              {' - '}
              {statusLabel(item.status)}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
