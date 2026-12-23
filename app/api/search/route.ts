import type { NextRequest } from 'next/server'
import { api, ApiError } from '@/lib/api'
import type { TicketPage } from '@/lib/types'

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') ?? ''

  try {
    const data = await api<TicketPage>(`/tickets?q=${encodeURIComponent(q)}&limit=5`)
    return Response.json(data, { headers: { 'cache-control': 'no-store' } })
  } catch (cause) {
    if (cause instanceof ApiError) {
      return Response.json(
        { error: cause.code, message: cause.message },
        { status: cause.status, headers: { 'cache-control': 'no-store' } },
      )
    }
    throw cause
  }
}
