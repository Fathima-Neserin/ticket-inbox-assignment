'use server'

import { api } from '@/lib/api'
import { getCurrentUser } from '@/lib/user'
import type { TicketStatus } from '@/lib/types'

export type UpdateStatusResult =
  | { ok: true }
  | { ok: false; message: string }

export async function updateStatus(
  id: number,
  status: TicketStatus,
): Promise<UpdateStatusResult> {
  const user = await getCurrentUser()
  if (user.role !== 'agent') {
    return { ok: false, message: 'Viewers cannot change ticket status.' }
  }

  await api(`/tickets/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
  return { ok: true }
}
