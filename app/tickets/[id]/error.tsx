'use client'

export default function TicketError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <section className="card ticket-detail" role="alert">
      <h1>Couldn't load this ticket</h1>
      <p className="muted">A temporary problem interrupted the request. Try again.</p>
      <button onClick={reset}>Try again</button>
    </section>
  )
}
