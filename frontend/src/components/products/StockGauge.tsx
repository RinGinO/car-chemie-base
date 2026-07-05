import { cn } from '@/lib/utils'
import type { Product } from '@/entities/types'

export function getStockLevel(product: Product): { ratio: number; status: 'ok' | 'mid' | 'low' } {
  const threshold = product.low_stock_threshold ?? product.total_volume_ml * 0.15
  const ratio = product.total_volume_ml > 0 ? product.current_volume_ml / product.total_volume_ml : 0

  if (product.current_volume_ml <= threshold) return { ratio, status: 'low' }
  if (ratio <= 0.4) return { ratio, status: 'mid' }
  return { ratio, status: 'ok' }
}

const statusLabel: Record<'ok' | 'mid' | 'low', string> = {
  ok: 'В наличии',
  mid: 'Средний остаток',
  low: 'Заканчивается',
}

const statusColor: Record<'ok' | 'mid' | 'low', string> = {
  ok: 'bg-success',
  mid: 'bg-warning',
  low: 'bg-destructive',
}

/**
 * Индикатор остатка в стиле щупа/датчика уровня — вертикальная шкала
 * с делениями, залитая до текущего уровня, плюс число в моно-шрифте.
 */
export function StockGauge({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { ratio, status } = getStockLevel(product)
  const percent = Math.max(0, Math.min(1, ratio)) * 100

  return (
    <div className="flex items-center gap-2">
      <div
        className="relative h-8 w-2.5 shrink-0 overflow-hidden rounded-sm bg-secondary"
        role="img"
        aria-label={`Остаток: ${statusLabel[status]}, ${Math.round(percent)}%`}
      >
        <div
          className={cn('absolute bottom-0 left-0 w-full transition-[height]', statusColor[status])}
          style={{ height: `${percent}%` }}
        />
        {/* деления как на щупе */}
        <div className="absolute inset-0 flex flex-col justify-between py-0.5 opacity-40">
          {[0, 1, 2].map((tick) => (
            <div key={tick} className="h-px w-full bg-foreground/40" />
          ))}
        </div>
      </div>
      <div className="flex flex-col leading-tight">
        <span className="font-mono text-xs font-semibold tabular-nums">
          {product.current_volume_ml}/{product.total_volume_ml} {product.unit}
        </span>
        {!compact && (
          <span
            className={cn(
              'text-[11px] font-medium uppercase tracking-wide',
              status === 'low' && 'text-destructive',
              status === 'mid' && 'text-warning',
              status === 'ok' && 'text-success',
            )}
          >
            {statusLabel[status]}
          </span>
        )}
      </div>
    </div>
  )
}
