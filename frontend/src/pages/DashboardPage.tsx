import { useQuery } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { Link } from 'react-router-dom'

import { fetchNotifications } from '@/entities/notifications'
import { fetchOverview } from '@/entities/stats'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

function todayLabel() {
  return new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function DashboardPage() {
  const { data: overview } = useQuery({ queryKey: ['stats', 'overview'], queryFn: fetchOverview })
  const { data: notifications } = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: () => fetchNotifications(true),
  })

  const hasIssues = (overview?.low_stock_count ?? 0) > 0

  return (
    <div className="flex flex-col gap-6">
      {/* Hero: состояние склада прямо сейчас, а не набор нейтральных цифр */}
      <div className="overflow-hidden rounded-md border border-border bg-card">
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="flex flex-col gap-1 p-5">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">{todayLabel()}</span>
            <span className="font-display text-3xl font-semibold tabular-nums">
              {overview?.total_products ?? '—'}
            </span>
            <span className="text-xs text-muted-foreground">товаров на складе</span>
          </div>
          <div className="flex flex-col gap-1 p-5">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">Оценка склада</span>
            <span className="font-mono text-3xl font-semibold tabular-nums">
              {overview?.total_value ?? '—'} <span className="text-lg text-muted-foreground">₽</span>
            </span>
            <span className="text-xs text-muted-foreground">суммарная стоимость</span>
          </div>
          <div
            className={
              hasIssues
                ? 'flex flex-col gap-1 bg-destructive/10 p-5'
                : 'flex flex-col gap-1 p-5'
            }
          >
            <span className="text-xs uppercase tracking-wide text-muted-foreground">Требуют внимания</span>
            <span
              className={
                hasIssues
                  ? 'font-display text-3xl font-semibold tabular-nums text-destructive'
                  : 'font-display text-3xl font-semibold tabular-nums text-success'
              }
            >
              {overview?.low_stock_count ?? '—'}
            </span>
            <span className="text-xs text-muted-foreground">
              {hasIssues ? 'позиций заканчивается' : 'всё в норме'}
            </span>
          </div>
        </div>
      </div>

      <Card>
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <Bell className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Последние уведомления
          </h2>
        </div>
        <CardContent className="flex flex-col gap-2 pt-4">
          {notifications && notifications.length > 0 ? (
            notifications.slice(0, 5).map((n) => (
              <Link
                key={n.id}
                to={`/products/${n.product_id}`}
                className="flex items-center justify-between rounded-sm border border-border p-3 text-sm transition-colors hover:bg-accent"
              >
                <span>{n.message}</span>
                <Badge variant={n.type === 'expired' ? 'destructive' : 'warning'}>
                  {n.type === 'low_stock' ? 'Остаток' : n.type === 'expired' ? 'Истёк' : 'Истекает'}
                </Badge>
              </Link>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Нет новых уведомлений — склад в порядке.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
