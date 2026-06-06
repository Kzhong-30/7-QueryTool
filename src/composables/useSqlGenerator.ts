import { computed } from 'vue'
import { useQueryStore } from '@/stores/queryStore'
import type { WhereCondition, SelectItem } from '@/types'

function escapeValue(value: string): string {
  if (!value) return "''"
  if (value.startsWith("'") && value.endsWith("'")) return value
  if (/^\d+(\.\d+)?$/.test(value)) return value
  return `'${value.replace(/'/g, "''")}'`
}

function buildSelectClause(items: SelectItem[]): string {
  if (items.length === 0) return 'SELECT *'
  const parts = items.map(item => {
    let expr = `${item.table}.${item.column}`
    if (item.aggregate) {
      expr = `${item.aggregate}(${expr})`
    }
    if (item.alias) {
      expr += ` AS ${item.alias}`
    }
    return expr
  })
  return `SELECT ${parts.join(', ')}`
}

function buildWhereCondition(cond: WhereCondition, isFirst: boolean = true): string {
  if (cond.type === 'condition') {
    const prefix = isFirst ? '' : `${cond.logic} `
    const col = `${cond.table}.${cond.column}`
    const op = cond.operator || '='
    
    if (op === 'IS NULL' || op === 'IS NOT NULL') {
      return `${prefix}${col} ${op}`
    }
    
    if (op === 'IN' || op === 'NOT IN') {
      const values = cond.value?.split(',').map(v => escapeValue(v.trim())).join(', ') || ''
      return `${prefix}${col} ${op} (${values})`
    }
    
    if (op === 'LIKE' || op === 'NOT LIKE') {
      const val = cond.value || ''
      const likeVal = val.includes('%') ? val : `%${val}%`
      return `${prefix}${col} ${op} ${escapeValue(likeVal)}`
    }
    
    return `${prefix}${col} ${op} ${escapeValue(cond.value || '')}`
  } else {
    if (!cond.children || cond.children.length === 0) return ''
    const prefix = isFirst ? '' : `${cond.logic} `
    const innerParts = cond.children.map((c, idx) => buildWhereCondition(c, idx === 0))
    const inner = innerParts.filter(Boolean).join(' ')
    return inner ? `${prefix}(${inner})` : ''
  }
}

function buildWhereClause(conditions: WhereCondition[]): string {
  if (conditions.length === 0) return ''
  const parts = conditions.map((c, idx) => buildWhereCondition(c, idx === 0))
  const filtered = parts.filter(Boolean)
  return filtered.length > 0 ? `WHERE ${filtered.join(' ')}` : ''
}

export function useSqlGenerator() {
  const store = useQueryStore()

  const generatedSql = computed(() => {
    const lines: string[] = []
    
    lines.push(buildSelectClause(store.selectItems))
    lines.push(`FROM ${store.mainTable}`)
    
    for (const join of store.joins) {
      if (!join.table) continue
      lines.push(
        `${join.type} JOIN ${join.table} ` +
        `ON ${join.leftTable}.${join.leftColumn} = ${join.table}.${join.rightColumn}`
      )
    }
    
    const whereClause = buildWhereClause(store.whereConditions)
    if (whereClause) lines.push(whereClause)
    
    if (store.groupBy.length > 0) {
      const groupParts = store.groupBy.map(g => `${g.table}.${g.column}`)
      lines.push(`GROUP BY ${groupParts.join(', ')}`)
    }
    
    if (store.orderBy.length > 0) {
      const orderParts = store.orderBy.map(o => `${o.table}.${o.column} ${o.direction}`)
      lines.push(`ORDER BY ${orderParts.join(', ')}`)
    }
    
    if (store.limit) {
      lines.push(`LIMIT ${store.limit.offset}, ${store.limit.count}`)
    }
    
    return lines.join('\n') + ';'
  })

  return {
    generatedSql
  }
}
