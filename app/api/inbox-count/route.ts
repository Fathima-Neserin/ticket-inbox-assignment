import { api, ApiError } from '@/lib/api'

export async function GET() {
  try {
    const data = await api<{ open: number }>('/tickets/inbox-count')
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
