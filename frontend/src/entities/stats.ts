import { api } from '@/lib/api'
import type { CategoryStat, ConsumptionPoint, StatsOverview, TopUsedItem } from './types'

export async function fetchOverview(): Promise<StatsOverview> {
  const { data } = await api.get<StatsOverview>('/stats/overview')
  return data
}

export async function fetchConsumption(period: 'day' | 'week' | 'month' = 'month'): Promise<ConsumptionPoint[]> {
  const { data } = await api.get<ConsumptionPoint[]>('/stats/consumption', { params: { period } })
  return data
}

export async function fetchTopUsed(limit = 10): Promise<TopUsedItem[]> {
  const { data } = await api.get<TopUsedItem[]>('/stats/top-used', { params: { limit } })
  return data
}

export async function fetchByCategory(): Promise<CategoryStat[]> {
  const { data } = await api.get<CategoryStat[]>('/stats/by-category')
  return data
}
