import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'

import { fetchNotifications, markNotificationRead } from '@/entities/notifications'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const typeLabels = {
  low_stock: 'Заканчивается',
  expiring_soon: 'Истекает срок',
  expired: 'Истёк срок',
}

export function NotificationsPage() {
  const queryClient = useQueryClient()
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications', 'all'],
    queryFn: () => fetchNotifications(false),
  })

  const markReadMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-2xl font-semibold uppercase tracking-wide">Уведомления</h1>

      {isLoading ? (
        <p className="text-muted-foreground">Загрузка...</p>
      ) : notifications && notifications.length > 0 ? (
        <div className="flex flex-col gap-2">
          {notifications.map((n) => (
            <Card key={n.id} className={cn(n.is_read && 'opacity-60')}>
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div className="flex flex-col gap-1">
                  <Badge variant={n.type === 'expired' ? 'destructive' : 'warning'} className="w-fit">
                    {typeLabels[n.type]}
                  </Badge>
                  <Link to={`/products/${n.product_id}`} className="text-sm hover:underline">
                    {n.message}
                  </Link>
                  <span className="text-xs text-muted-foreground">
                    {new Date(n.created_at).toLocaleString('ru-RU')}
                  </span>
                </div>
                {!n.is_read && (
                  <Button size="sm" variant="outline" onClick={() => markReadMutation.mutate(n.id)}>
                    Прочитано
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">Уведомлений нет — склад под контролем.</p>
      )}
    </div>
  )
}
