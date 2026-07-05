import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Minus } from 'lucide-react'
import { Link } from 'react-router-dom'

import { createOperation } from '@/entities/stockOperations'
import type { Product } from '@/entities/types'
import { Card, CardContent } from '@/components/ui/card'
import { StockGauge } from '@/components/products/StockGauge'

const QUICK_USE_AMOUNT = 10

export function ProductCard({ product }: { product: Product }) {
  const queryClient = useQueryClient()
  const apiOrigin = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/api\/v1\/?$/, '')

  const quickUseMutation = useMutation({
    mutationFn: () => createOperation(product.id, { type: 'usage', amount_ml: QUICK_USE_AMOUNT }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['operations', product.id] })
    },
  })

  function handleQuickUse(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    quickUseMutation.mutate()
  }

  return (
    <Link to={`/products/${product.id}`}>
      <Card className="group h-full transition-shadow hover:shadow-md">
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-t-md bg-secondary">
          {product.photo_path ? (
            <img
              src={`${apiOrigin}${product.photo_path}`}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-4xl">🧴</span>
          )}
        </div>
        <CardContent className="flex flex-col gap-2 p-3">
          <div className="line-clamp-2 text-sm font-medium">{product.name}</div>
          <div className="flex items-center justify-between gap-2">
            <StockGauge product={product} compact />
            {product.price && (
              <span className="font-mono text-xs text-muted-foreground">{product.price} ₽</span>
            )}
          </div>
          <button
            type="button"
            onClick={handleQuickUse}
            disabled={quickUseMutation.isPending || product.current_volume_ml <= 0}
            title={`Списать ${QUICK_USE_AMOUNT} ${product.unit}`}
            className="flex items-center justify-center gap-1 rounded-sm border border-border py-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Minus className="h-3 w-3" />
            {QUICK_USE_AMOUNT} {product.unit}
          </button>
        </CardContent>
      </Card>
    </Link>
  )
}
