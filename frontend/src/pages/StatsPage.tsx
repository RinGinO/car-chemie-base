import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { fetchByCategory, fetchConsumption, fetchTopUsed } from '@/entities/stats'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const COLORS = ['#0d9c93', '#e08a00', '#4338ca', '#c2410c', '#22a06b', '#e5473a', '#0891b2']

export function StatsPage() {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('month')

  const { data: consumption } = useQuery({
    queryKey: ['stats', 'consumption', period],
    queryFn: () => fetchConsumption(period),
  })
  const { data: topUsed } = useQuery({ queryKey: ['stats', 'top-used'], queryFn: () => fetchTopUsed(10) })
  const { data: byCategory } = useQuery({ queryKey: ['stats', 'by-category'], queryFn: fetchByCategory })

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-semibold uppercase tracking-wide">Статистика</h1>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground">Расход по периодам</CardTitle>
          <div className="flex gap-1">
            {(['day', 'week', 'month'] as const).map((p) => (
              <Button key={p} size="sm" variant={period === p ? 'default' : 'outline'} onClick={() => setPeriod(p)}>
                {p === 'day' ? 'День' : p === 'week' ? 'Неделя' : 'Месяц'}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={consumption}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="period" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="amount_ml" fill="#0d9c93" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground">Топ используемых средств</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topUsed} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis type="number" fontSize={12} />
                <YAxis dataKey="product_name" type="category" width={120} fontSize={11} />
                <Tooltip />
                <Bar dataKey="total_used_ml" fill="#e08a00" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground">Структура склада по категориям</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byCategory} dataKey="count" nameKey="category" outerRadius={90} label>
                  {byCategory?.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
