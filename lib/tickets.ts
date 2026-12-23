import { api, ApiError } from './api'
import type { Category, TicketDetail, TicketPage, TicketStatus, TicketSummary } from './types'

export async function getTickets(filters: { status?: TicketStatus; q?: string } = {}) {
  const params = new URLSearchParams()
  if (filters.status) params.set('status', filters.status)
  if (filters.q) params.set('q', filters.q)

  let retriesRemaining = 2
  while (true) {
    try {
      return await api<TicketPage>(`/tickets?${params}`)
    } catch (cause) {
      if (
        retriesRemaining === 0 ||
        !(cause instanceof ApiError) ||
        cause.status !== 500 ||
        cause.code !== 'upstream_unavailable'
      ) {
        throw cause
      }
      retriesRemaining -= 1
    }
  }
}

export async function getTicket(id: number) {
  return api<TicketDetail>(`/tickets/${id}`)
}

export async function getRelatedTickets(id: number) {
  return api<{ items: TicketSummary[] }>(`/tickets/${id}/related`)
}

export async function getCategories() {
  return api<{ items: Category[] }>('/meta/categories')
}
