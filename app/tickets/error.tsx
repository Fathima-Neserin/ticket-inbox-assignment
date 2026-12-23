'use client'

export default function TicketsError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <section className="card" role="alert" style={{ padding: 20 }}>
      <h2>Couldn't load tickets</h2>
      <p className="muted">
        A temporary problem interrupted the request. If you just changed a status,
        try again to check whether it was saved.
      </p>
      <button onClick={reset}>Try again</button>
    </section>
  )
}
