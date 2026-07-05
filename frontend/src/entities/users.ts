import { api } from '@/lib/api'
import type { User, UserRole } from './types'

export interface UserCreatePayload {
  username: string
  password: string
  role: UserRole
}

export interface UserUpdatePayload {
  password?: string
  role?: UserRole
  is_active?: boolean
}

export async function fetchUsers(): Promise<User[]> {
  const { data } = await api.get<User[]>('/users')
  return data
}

export async function createUser(payload: UserCreatePayload): Promise<User> {
  const { data } = await api.post<User>('/users', payload)
  return data
}

export async function updateUser(id: number, payload: UserUpdatePayload): Promise<User> {
  const { data } = await api.patch<User>(`/users/${id}`, payload)
  return data
}

export async function deleteUser(id: number): Promise<void> {
  await api.delete(`/users/${id}`)
}
