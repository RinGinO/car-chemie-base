import { api } from '@/lib/api'
import type { Product, Unit } from './types'

export interface ProductFilters {
  q?: string
  category_id?: number
  brand_id?: number
  low_stock?: boolean
  sort_by?: 'name' | 'expiry_date' | 'current_volume_ml' | 'price' | 'created_at'
  order?: 'asc' | 'desc'
}

export interface ProductCreatePayload {
  name: string
  category_id?: number | null
  brand_id?: number | null
  total_volume_ml: number
  current_volume_ml?: number | null
  unit: Unit
  price?: number | null
  purchase_date?: string | null
  expiry_date?: string | null
  low_stock_threshold?: number | null
}

export type ProductUpdatePayload = Partial<ProductCreatePayload>

export async function fetchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const { data } = await api.get<Product[]>('/products', { params: filters })
  return data
}

export async function fetchProduct(id: number): Promise<Product> {
  const { data } = await api.get<Product>(`/products/${id}`)
  return data
}

export async function createProduct(payload: ProductCreatePayload): Promise<Product> {
  const { data } = await api.post<Product>('/products', payload)
  return data
}

export async function updateProduct(id: number, payload: ProductUpdatePayload): Promise<Product> {
  const { data } = await api.patch<Product>(`/products/${id}`, payload)
  return data
}

export async function deleteProduct(id: number): Promise<void> {
  await api.delete(`/products/${id}`)
}

export async function uploadProductPhoto(id: number, file: File): Promise<Product> {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post<Product>(`/products/${id}/photo`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}
