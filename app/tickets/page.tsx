import { Suspense } from 'react'
import { getTickets } from '@/lib/tickets'
import { SearchBox } from '@/components/SearchBox'
import { TicketTable } from '@/components/TicketTable'
import { getCurrentUser } from '@/lib/user'
import { STATUS_OPTIONS } from '@/lib/status'
import type { TicketStatus } from '@/lib/types'
import { TicketFilters } from '@/components/TicketFilters'

type TicketsSearchParams = Promise<Record<string, string | string[] | undefined>>

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default function TicketsPage({
  searchParams,
}: {
  searchParams: TicketsSearchParams
}) {
  return (
    <>
      <div className="topbar">
        <h1>Tickets</h1>
        <SearchBox />
      </div>
      <Suspense fallback={<p className="muted">Loading tickets…</p>}>
        <TicketList searchParams={searchParams} />
      </Suspense>
    </>
  )
}

async function TicketList({ searchParams }: { searchParams: TicketsSearchParams }) {
  const params = await searchParams
  const statusParam = firstParam(params.status)
  const status = STATUS_OPTIONS.find((option) => option.value === statusParam)?.value
  const query = firstParam(params.q)?.trim() ?? ''
  const filters: { status?: TicketStatus; q?: string } = {}
  if (status) filters.status = status
  if (query) filters.q = query

  const [page, user] = await Promise.all([getTickets(filters), getCurrentUser()])
  return (
    <>
      <TicketFilters status={status ?? 'all'} query={query} />
      <TicketTable tickets={page.items} canChangeStatus={user.role === 'agent'} />
    </>
  )
}
