import { api } from '@/lib/api'
import type { AppNotification } from './types'

export async function fetchNotifications(unreadOnly = false): Promise<AppNotification[]> {
  const { data } = await api.get<AppNotification[]>('/notifications', {
    params: { unread_only: unreadOnly },
  })
  return data
}

export async function markNotificationRead(id: number): Promise<AppNotification> {
  const { data } = await api.patch<AppNotification>(`/notifications/${id}/read`)
  return data
}
