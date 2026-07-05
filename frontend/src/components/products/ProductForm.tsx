import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, X } from 'lucide-react'
import { useState } from 'react'

import { createBrand, createCategory, fetchBrands, fetchCategories } from '@/entities/categories'
import type { ProductCreatePayload } from '@/entities/products'
import type { Unit } from '@/entities/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface ProductFormProps {
  initialValues?: Partial<ProductCreatePayload>
  onSubmit: (payload: ProductCreatePayload) => void | Promise<void>
  isSubmitting?: boolean
  submitLabel?: string
}

export function ProductForm({ initialValues, onSubmit, isSubmitting, submitLabel = 'Сохранить' }: ProductFormProps) {
  const queryClient = useQueryClient()
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const { data: brands } = useQuery({ queryKey: ['brands'], queryFn: fetchBrands })

  const [name, setName] = useState(initialValues?.name ?? '')
  const [categoryId, setCategoryId] = useState<string>(initialValues?.category_id?.toString() ?? '')
  const [brandId, setBrandId] = useState<string>(initialValues?.brand_id?.toString() ?? '')

  const [isAddingCategory, setIsAddingCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [isAddingBrand, setIsAddingBrand] = useState(false)
  const [newBrandName, setNewBrandName] = useState('')

  const createCategoryMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: (category) => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      setCategoryId(category.id.toString())
      setNewCategoryName('')
      setIsAddingCategory(false)
    },
  })

  const createBrandMutation = useMutation({
    mutationFn: createBrand,
    onSuccess: (brand) => {
      queryClient.invalidateQueries({ queryKey: ['brands'] })
      setBrandId(brand.id.toString())
      setNewBrandName('')
      setIsAddingBrand(false)
    },
  })

  function handleCreateCategory() {
    if (newCategoryName.trim()) createCategoryMutation.mutate(newCategoryName.trim())
  }

  function handleCreateBrand() {
    if (newBrandName.trim()) createBrandMutation.mutate(newBrandName.trim())
  }
  const [totalVolume, setTotalVolume] = useState<string>(initialValues?.total_volume_ml?.toString() ?? '')
  const [unit, setUnit] = useState<Unit>(initialValues?.unit ?? 'ml')
  const [price, setPrice] = useState<string>(initialValues?.price?.toString() ?? '')
  const [purchaseDate, setPurchaseDate] = useState(initialValues?.purchase_date ?? '')
  const [expiryDate, setExpiryDate] = useState(initialValues?.expiry_date ?? '')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSubmit({
      name,
      category_id: categoryId ? Number(categoryId) : null,
      brand_id: brandId ? Number(brandId) : null,
      total_volume_ml: Number(totalVolume),
      unit,
      price: price ? Number(price) : null,
      purchase_date: purchaseDate || null,
      expiry_date: expiryDate || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Название</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="category">Категория</Label>
          {isAddingCategory ? (
            <div className="flex gap-2">
              <Input
                autoFocus
                placeholder="Название категории"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleCreateCategory()
                  }
                }}
              />
              <Button
                type="button"
                size="icon"
                variant="secondary"
                onClick={handleCreateCategory}
                disabled={createCategoryMutation.isPending}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button type="button" size="icon" variant="ghost" onClick={() => setIsAddingCategory(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <select
                id="category"
                className="h-10 flex-1 rounded-md border border-input bg-transparent px-3 text-sm"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Без категории</option>
                {categories?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <Button type="button" size="icon" variant="outline" onClick={() => setIsAddingCategory(true)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="brand">Бренд</Label>
          {isAddingBrand ? (
            <div className="flex gap-2">
              <Input
                autoFocus
                placeholder="Название бренда"
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleCreateBrand()
                  }
                }}
              />
              <Button
                type="button"
                size="icon"
                variant="secondary"
                onClick={handleCreateBrand}
                disabled={createBrandMutation.isPending}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button type="button" size="icon" variant="ghost" onClick={() => setIsAddingBrand(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <select
                id="brand"
                className="h-10 flex-1 rounded-md border border-input bg-transparent px-3 text-sm"
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
              >
                <option value="">Без бренда</option>
                {brands?.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <Button type="button" size="icon" variant="outline" onClick={() => setIsAddingBrand(true)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="volume">Объём</Label>
          <Input
            id="volume"
            type="number"
            step="0.01"
            value={totalVolume}
            onChange={(e) => setTotalVolume(e.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="unit">Единица</Label>
          <select
            id="unit"
            className="h-10 rounded-md border border-input bg-transparent px-3 text-sm"
            value={unit}
            onChange={(e) => setUnit(e.target.value as Unit)}
          >
            <option value="ml">мл</option>
            <option value="g">г</option>
            <option value="pcs">шт</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="price">Цена, ₽</Label>
          <Input id="price" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="purchaseDate">Дата покупки</Label>
          <Input
            id="purchaseDate"
            type="date"
            value={purchaseDate}
            onChange={(e) => setPurchaseDate(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="expiryDate">Срок годности</Label>
        <Input id="expiryDate" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Сохранение...' : submitLabel}
      </Button>
    </form>
  )
}
