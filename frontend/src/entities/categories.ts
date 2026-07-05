import { api } from '@/lib/api'
import type { Brand, Category } from './types'

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await api.get<Category[]>('/categories')
  return data
}

export async function createCategory(name: string): Promise<Category> {
  const { data } = await api.post<Category>('/categories', { name })
  return data
}

export async function deleteCategory(id: number): Promise<void> {
  await api.delete(`/categories/${id}`)
}

export async function fetchBrands(): Promise<Brand[]> {
  const { data } = await api.get<Brand[]>('/brands')
  return data
}

export async function createBrand(name: string): Promise<Brand> {
  const { data } = await api.post<Brand>('/brands', { name })
  return data
}
