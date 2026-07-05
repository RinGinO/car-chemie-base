import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Camera, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { fetchBrands, fetchCategories } from '@/entities/categories'
import { deleteProduct, fetchProduct, uploadProductPhoto } from '@/entities/products'
import { createOperation, fetchOperations, type StockOperationPayload } from '@/entities/stockOperations'
import type { OperationType } from '@/entities/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { StockGauge } from '@/components/products/StockGauge'
import { cn } from '@/lib/utils'

const operationLabels: Record<OperationType, string> = {
  income: 'Приход',
  usage: 'Расход',
  adjustment: 'Корректировка',
}

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const productId = Number(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: product } = useQuery({
    queryKey: ['products', productId],
    queryFn: () => fetchProduct(productId),
  })
  const { data: operations } = useQuery({
    queryKey: ['operations', productId],
    queryFn: () => fetchOperations(productId),
  })
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const { data: brands } = useQuery({ queryKey: ['brands'], queryFn: fetchBrands })

  const [operationType, setOperationType] = useState<OperationType>('usage')
  const [amount, setAmount] = useState('')
  const [comment, setComment] = useState('')
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false)

  const operationMutation = useMutation({
    mutationFn: (payload: StockOperationPayload) => createOperation(productId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', productId] })
      queryClient.invalidateQueries({ queryKey: ['operations', productId] })
      setAmount('')
      setComment('')
    },
  })

  const photoMutation = useMutation({
    mutationFn: (file: File) => uploadProductPhoto(productId, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products', productId] }),
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteProduct(productId),
    onSuccess: () => navigate('/products'),
  })

  if (!product) return <p className="text-muted-foreground">Загрузка...</p>

  const categoryName = categories?.find((c) => c.id === product.category_id)?.name
  const brandName = brands?.find((b) => b.id === product.brand_id)?.name
  const apiOrigin = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/api\/v1\/?$/, '')

  function handleOperationSubmit(e: React.FormEvent) {
    e.preventDefault()
    operationMutation.mutate({ type: operationType, amount_ml: Number(amount), comment: comment || null })
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) photoMutation.mutate(file)
  }

  function handlePhotoDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDraggingPhoto(false)
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) photoMutation.mutate(file)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link to="/products" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Назад к товарам
        </Link>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            if (confirm('Удалить товар безвозвратно?')) deleteMutation.mutate()
          }}
        >
          <Trash2 className="h-4 w-4" />
          Удалить
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div
            className={cn(
              'relative flex aspect-square items-center justify-center overflow-hidden rounded-t-md bg-secondary transition-colors',
              isDraggingPhoto && 'ring-2 ring-inset ring-primary',
            )}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDraggingPhoto(true)
            }}
            onDragLeave={() => setIsDraggingPhoto(false)}
            onDrop={handlePhotoDrop}
          >
            {product.photo_path ? (
              <img src={`${apiOrigin}${product.photo_path}`} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-6xl">🧴</span>
            )}
            {isDraggingPhoto && (
              <div className="absolute inset-0 flex items-center justify-center bg-primary/20 text-sm font-medium uppercase tracking-wide text-primary">
                Отпустите, чтобы загрузить
              </div>
            )}
            <label className="absolute bottom-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
              <Camera className="h-4 w-4" />
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </label>
          </div>
          <CardContent className="flex flex-col gap-3 pt-4">
            <h1 className="font-display text-xl font-semibold">{product.name}</h1>
            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
              {categoryName && <Badge variant="secondary">{categoryName}</Badge>}
              {brandName && <Badge variant="outline">{brandName}</Badge>}
            </div>
            <StockGauge product={product} />
            <div className="mt-1 grid grid-cols-2 gap-2 text-sm">
              {product.price && (
                <>
                  <div className="text-muted-foreground">Цена</div>
                  <div className="text-right font-medium">{product.price} ₽</div>
                </>
              )}
              {product.expiry_date && (
                <>
                  <div className="text-muted-foreground">Срок годности</div>
                  <div className="text-right font-medium">{product.expiry_date}</div>
                </>
              )}
              {product.purchase_date && (
                <>
                  <div className="text-muted-foreground">Дата покупки</div>
                  <div className="text-right font-medium">{product.purchase_date}</div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground">
                Изменить остаток
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleOperationSubmit} className="flex flex-col gap-4">
                <div className="flex gap-2">
                  {(Object.keys(operationLabels) as OperationType[]).map((type) => (
                    <Button
                      key={type}
                      type="button"
                      variant={operationType === type ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setOperationType(type)}
                    >
                      {operationLabels[type]}
                    </Button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="amount">
                      {operationType === 'adjustment' ? 'Новый остаток' : 'Количество'}
                    </Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="comment">Комментарий</Label>
                    <Input id="comment" value={comment} onChange={(e) => setComment(e.target.value)} />
                  </div>
                </div>
                <Button type="submit" disabled={operationMutation.isPending}>
                  Применить
                </Button>
                {operationMutation.isError && (
                  <p className="text-sm text-destructive">
                    Операция не применена: остатка недостаточно для списания такого количества.
                  </p>
                )}
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground">
                История операций
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {operations && operations.length > 0 ? (
                operations.map((op) => (
                  <div
                    key={op.id}
                    className="flex items-center justify-between rounded-sm border border-border p-3 text-sm"
                  >
                    <div className="flex flex-col">
                      <span className="font-medium">{operationLabels[op.type]}</span>
                      {op.comment && <span className="text-muted-foreground">{op.comment}</span>}
                      <span className="text-xs text-muted-foreground">
                        {new Date(op.created_at).toLocaleString('ru-RU')}
                      </span>
                    </div>
                    <span className={cn('font-mono font-medium', op.amount_ml >= 0 ? 'text-success' : 'text-destructive')}>
                      {op.amount_ml >= 0 ? '+' : ''}
                      {op.amount_ml} {product.unit}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Операций пока нет. Спишите или пополните остаток выше.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
