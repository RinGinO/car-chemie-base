import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { fetchNotifications } from '@/entities/notifications'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

const SESSION_KEY = 'low_stock_notice_shown'

export function LowStockLoginNotice() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const { data: notifications } = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: () => fetchNotifications(true),
  })

  const lowStockItems = (notifications ?? []).filter((n) => n.type === 'low_stock')

  useEffect(() => {
    if (lowStockItems.length === 0) return
    if (sessionStorage.getItem(SESSION_KEY)) return

    setOpen(true)
    sessionStorage.setItem(SESSION_KEY, '1')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lowStockItems.length])

  function handleSelect(productId: number) {
    setOpen(false)
    navigate(`/products/${productId}`)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Заканчиваются средства</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          {lowStockItems.map((n) => (
            <button
              key={n.id}
              onClick={() => handleSelect(n.product_id)}
              className="flex items-center justify-between gap-3 rounded-md border border-border p-3 text-left text-sm transition-colors hover:bg-accent"
            >
              <span>{n.message}</span>
              <Badge variant="warning" className="shrink-0">
                Заканчивается
              </Badge>
            </button>
          ))}
        </div>
        <Button variant="outline" onClick={() => setOpen(false)}>
          Закрыть
        </Button>
      </DialogContent>
    </Dialog>
  )
}
