export type UserRole = 'admin' | 'user'

export interface User {
  id: number
  username: string
  role: UserRole
  is_active: boolean
}

export interface Category {
  id: number
  name: string
}

export interface Brand {
  id: number
  name: string
}

export type Unit = 'ml' | 'g' | 'pcs'

export interface Product {
  id: number
  name: string
  category_id: number | null
  brand_id: number | null
  total_volume_ml: number
  current_volume_ml: number
  unit: Unit
  price: number | null
  photo_path: string | null
  purchase_date: string | null
  expiry_date: string | null
  low_stock_threshold: number | null
  created_at: string
  updated_at: string
  created_by: number | null
}

export type OperationType = 'income' | 'usage' | 'adjustment'

export interface StockOperation {
  id: number
  product_id: number
  user_id: number | null
  type: OperationType
  amount_ml: number
  comment: string | null
  created_at: string
}

export type NotificationType = 'low_stock' | 'expiring_soon' | 'expired'

export interface AppNotification {
  id: number
  product_id: number
  type: NotificationType
  message: string
  is_read: boolean
  created_at: string
}

export interface StatsOverview {
  total_products: number
  total_value: number
  low_stock_count: number
}

export interface ConsumptionPoint {
  period: string
  amount_ml: number
}

export interface TopUsedItem {
  product_id: number
  product_name: string
  total_used_ml: number
}

export interface CategoryStat {
  category: string
  count: number
}
