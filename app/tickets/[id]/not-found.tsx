import Link from 'next/link'

export default function TicketNotFound() {
  return (
    <section className="card ticket-detail">
      <h1>Ticket not found</h1>
      <p className="muted">This ticket does not exist or is not available to your team.</p>
      <Link href="/tickets">Back to tickets</Link>
    </section>
  )
}
