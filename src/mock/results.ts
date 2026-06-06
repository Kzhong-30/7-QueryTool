import type { QueryResult, SelectItem } from '@/types'

const mockUsers = [
  { id: 1, name: '张三', email: 'zhangsan@example.com', age: 28, status: 'active', created_at: '2024-01-15 10:30:00' },
  { id: 2, name: '李四', email: 'lisi@example.com', age: 35, status: 'active', created_at: '2024-02-20 14:20:00' },
  { id: 3, name: '王五', email: 'wangwu@example.com', age: 22, status: 'inactive', created_at: '2024-03-10 09:15:00' },
  { id: 4, name: '赵六', email: 'zhaoliu@example.com', age: 42, status: 'active', created_at: '2024-01-25 16:45:00' },
  { id: 5, name: '钱七', email: 'qianqi@example.com', age: 31, status: 'active', created_at: '2024-04-05 11:00:00' },
  { id: 6, name: '孙八', email: 'sunba@example.com', age: 27, status: 'pending', created_at: '2024-04-12 08:30:00' },
  { id: 7, name: '周九', email: 'zhoujiu@example.com', age: 38, status: 'active', created_at: '2024-02-28 13:20:00' },
  { id: 8, name: '吴十', email: 'wushi@example.com', age: 25, status: 'inactive', created_at: '2024-03-22 15:10:00' }
]

const mockOrders = [
  { id: 101, user_id: 1, amount: 299.00, status: 'completed', created_at: '2024-05-10 14:30:00' },
  { id: 102, user_id: 2, amount: 599.00, status: 'completed', created_at: '2024-05-11 09:20:00' },
  { id: 103, user_id: 1, amount: 150.00, status: 'pending', created_at: '2024-05-12 16:45:00' },
  { id: 104, user_id: 4, amount: 899.00, status: 'completed', created_at: '2024-05-13 11:00:00' },
  { id: 105, user_id: 2, amount: 350.00, status: 'shipped', created_at: '2024-05-14 10:15:00' },
  { id: 106, user_id: 5, amount: 1299.00, status: 'completed', created_at: '2024-05-15 08:30:00' },
  { id: 107, user_id: 7, amount: 75.00, status: 'cancelled', created_at: '2024-05-16 13:40:00' },
  { id: 108, user_id: 1, amount: 450.00, status: 'completed', created_at: '2024-05-17 15:20:00' }
]

const mockProducts = [
  { id: 1, name: 'iPhone 15', price: 7999.00, category: '电子产品', stock: 150 },
  { id: 2, name: 'MacBook Air', price: 8999.00, category: '电子产品', stock: 80 },
  { id: 3, name: 'AirPods Pro', price: 1899.00, category: '电子产品', stock: 300 },
  { id: 4, name: '机械键盘', price: 599.00, category: '配件', stock: 200 },
  { id: 5, name: '无线鼠标', price: 299.00, category: '配件', stock: 500 },
  { id: 6, name: '显示器支架', price: 399.00, category: '配件', stock: 120 }
]

const mockOrderItems = [
  { id: 1, order_id: 101, product_id: 3, quantity: 1, unit_price: 1899.00 },
  { id: 2, order_id: 101, product_id: 5, quantity: 2, unit_price: 299.00 },
  { id: 3, order_id: 102, product_id: 1, quantity: 1, unit_price: 7999.00 },
  { id: 4, order_id: 103, product_id: 4, quantity: 1, unit_price: 599.00 },
  { id: 5, order_id: 104, product_id: 2, quantity: 1, unit_price: 8999.00 },
  { id: 6, order_id: 104, product_id: 3, quantity: 2, unit_price: 1899.00 },
  { id: 7, order_id: 105, product_id: 6, quantity: 2, unit_price: 399.00 },
  { id: 8, order_id: 106, product_id: 1, quantity: 1, unit_price: 7999.00 },
  { id: 9, order_id: 106, product_id: 2, quantity: 1, unit_price: 8999.00 },
  { id: 10, order_id: 108, product_id: 4, quantity: 1, unit_price: 599.00 },
  { id: 11, order_id: 108, product_id: 5, quantity: 1, unit_price: 299.00 },
  { id: 12, order_id: 108, product_id: 6, quantity: 1, unit_price: 399.00 }
]

export function generateMockResult(selectItems: SelectItem[], limit: { offset: number; count: number } | null): QueryResult {
  const columns = selectItems.map(item => {
    const colName = item.alias || item.column
    return item.aggregate ? `${item.aggregate.toLowerCase()}_${colName}` : colName
  })

  let rows: Record<string, unknown>[] = []
  const allTables = ['users', 'orders', 'products', 'order_items']
  
  const hasUsers = selectItems.some(s => s.table === 'users') || selectItems.length === 0
  const hasOrders = selectItems.some(s => s.table === 'orders')
  const hasProducts = selectItems.some(s => s.table === 'products')
  const hasOrderItems = selectItems.some(s => s.table === 'order_items')

  if (hasUsers && hasOrders && hasProducts && hasOrderItems) {
    rows = mockOrderItems.map(oi => {
      const order = mockOrders.find(o => o.id === oi.order_id)!
      const user = mockUsers.find(u => u.id === order.user_id)!
      const product = mockProducts.find(p => p.id === oi.product_id)!
      return { ...user, ...order, ...product, ...oi }
    })
  } else if (hasUsers && hasOrders) {
    rows = mockOrders.map(o => {
      const user = mockUsers.find(u => u.id === o.user_id)!
      return { ...user, ...o }
    })
  } else if (hasOrders && hasOrderItems) {
    rows = mockOrderItems.map(oi => {
      const order = mockOrders.find(o => o.id === oi.order_id)!
      return { ...order, ...oi }
    })
  } else if (hasOrderItems && hasProducts) {
    rows = mockOrderItems.map(oi => {
      const product = mockProducts.find(p => p.id === oi.product_id)!
      return { ...product, ...oi }
    })
  } else if (hasOrders) {
    rows = mockOrders as unknown as Record<string, unknown>[]
  } else if (hasProducts) {
    rows = mockProducts as unknown as Record<string, unknown>[]
  } else if (hasOrderItems) {
    rows = mockOrderItems as unknown as Record<string, unknown>[]
  } else {
    rows = mockUsers as unknown as Record<string, unknown>[]
  }

  const resultRows = rows.map(row => {
    const resultRow: Record<string, unknown> = {}
    selectItems.forEach((item, idx) => {
      const colKey = columns[idx]
      const rowKey = item.aggregate ? item.column : item.column
      let value = row[rowKey]
      
      if (item.aggregate === 'COUNT') {
        value = rows.length
      } else if (item.aggregate === 'SUM' && typeof value === 'number') {
        value = rows.reduce((sum, r) => sum + (Number(r[rowKey]) || 0), 0)
      } else if (item.aggregate === 'AVG' && typeof value === 'number') {
        const total = rows.reduce((sum, r) => sum + (Number(r[rowKey]) || 0), 0)
        value = Math.round((total / rows.length) * 100) / 100
      } else if (item.aggregate === 'MIN' && typeof value === 'number') {
        value = Math.min(...rows.map(r => Number(r[rowKey]) || 0))
      } else if (item.aggregate === 'MAX' && typeof value === 'number') {
        value = Math.max(...rows.map(r => Number(r[rowKey]) || 0))
      }
      
      resultRow[colKey] = value
    })
    return resultRow
  })

  if (selectItems.length === 0) {
    return {
      columns: Object.keys(rows[0] || {}),
      rows: limit ? rows.slice(limit.offset, limit.offset + limit.count) : rows
    }
  }

  const uniqueRows = Array.from(new Map(resultRows.map(r => [JSON.stringify(r), r])).values())
  
  return {
    columns,
    rows: limit ? uniqueRows.slice(limit.offset, limit.offset + limit.count) : uniqueRows
  }
}
