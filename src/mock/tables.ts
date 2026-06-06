import type { Table } from '@/types'

export const mockTables: Table[] = [
  {
    name: 'users',
    columns: [
      { name: 'id', type: 'INT', table: 'users' },
      { name: 'name', type: 'VARCHAR(100)', table: 'users' },
      { name: 'email', type: 'VARCHAR(255)', table: 'users' },
      { name: 'age', type: 'INT', table: 'users' },
      { name: 'status', type: 'VARCHAR(20)', table: 'users' },
      { name: 'created_at', type: 'DATETIME', table: 'users' }
    ]
  },
  {
    name: 'orders',
    columns: [
      { name: 'id', type: 'INT', table: 'orders' },
      { name: 'user_id', type: 'INT', table: 'orders' },
      { name: 'amount', type: 'DECIMAL(10,2)', table: 'orders' },
      { name: 'status', type: 'VARCHAR(20)', table: 'orders' },
      { name: 'created_at', type: 'DATETIME', table: 'orders' }
    ]
  },
  {
    name: 'products',
    columns: [
      { name: 'id', type: 'INT', table: 'products' },
      { name: 'name', type: 'VARCHAR(200)', table: 'products' },
      { name: 'price', type: 'DECIMAL(10,2)', table: 'products' },
      { name: 'category', type: 'VARCHAR(50)', table: 'products' },
      { name: 'stock', type: 'INT', table: 'products' }
    ]
  },
  {
    name: 'order_items',
    columns: [
      { name: 'id', type: 'INT', table: 'order_items' },
      { name: 'order_id', type: 'INT', table: 'order_items' },
      { name: 'product_id', type: 'INT', table: 'order_items' },
      { name: 'quantity', type: 'INT', table: 'order_items' },
      { name: 'unit_price', type: 'DECIMAL(10,2)', table: 'order_items' }
    ]
  }
]

export function getTableByName(name: string): Table | undefined {
  return mockTables.find(t => t.name === name)
}

export function getColumn(tableName: string, columnName: string) {
  const table = getTableByName(tableName)
  return table?.columns.find(c => c.name === columnName)
}

export function getAllColumns() {
  return mockTables.flatMap(t => t.columns)
}
