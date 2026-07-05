import { api } from '@/lib/api'
import type { OperationType, StockOperation } from './types'

export interface StockOperationPayload {
  type: OperationType
  amount_ml: number
  comment?: string | null
}

export async function fetchOperations(productId: number): Promise<StockOperation[]> {
  const { data } = await api.get<StockOperation[]>(`/products/${productId}/operations`)
  return data
}

export async function createOperation(
  productId: number,
  payload: StockOperationPayload,
): Promise<StockOperation> {
  const { data } = await api.post<StockOperation>(`/products/${productId}/operations`, payload)
  return data
}
