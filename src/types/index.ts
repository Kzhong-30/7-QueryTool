export interface Column {
  name: string
  type: string
  table: string
}

export interface Table {
  name: string
  columns: Column[]
}

export type AggregateFunction = 'COUNT' | 'SUM' | 'AVG' | 'MIN' | 'MAX' | ''

export interface SelectItem {
  id: string
  table: string
  column: string
  alias?: string
  aggregate?: AggregateFunction
}

export type WhereLogic = 'AND' | 'OR'

export type WhereType = 'condition' | 'group'

export interface WhereCondition {
  id: string
  type: WhereType
  logic?: WhereLogic
  table?: string
  column?: string
  operator?: string
  value?: string
  children?: WhereCondition[]
}

export type JoinType = 'INNER' | 'LEFT' | 'RIGHT' | 'FULL'

export interface JoinItem {
  id: string
  type: JoinType
  table: string
  leftTable: string
  leftColumn: string
  rightColumn: string
}

export type OrderDirection = 'ASC' | 'DESC'

export interface OrderByItem {
  id: string
  table: string
  column: string
  direction: OrderDirection
}

export interface QueryState {
  selectItems: SelectItem[]
  whereConditions: WhereCondition[]
  joins: JoinItem[]
  groupBy: { table: string; column: string }[]
  orderBy: OrderByItem[]
  limit: { offset: number; count: number } | null
  mainTable: string
}

export interface QueryResult {
  columns: string[]
  rows: Record<string, unknown>[]
}

export interface QueryTemplate {
  id: string
  name: string
  queryState: QueryState
  createdAt: string
}

export type DropTargetType = 'select' | 'where' | 'join' | 'groupBy' | 'orderBy'

export const COMPARISON_OPERATORS = [
  '=', '!=', '>', '<', '>=', '<=',
  'LIKE', 'NOT LIKE', 'IN', 'NOT IN',
  'IS NULL', 'IS NOT NULL'
] as const

export const JOIN_TYPES: JoinType[] = ['INNER', 'LEFT', 'RIGHT', 'FULL']

export const AGGREGATE_FUNCTIONS: AggregateFunction[] = ['', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX']
