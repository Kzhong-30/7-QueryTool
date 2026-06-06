import { format } from 'sql-formatter'

export function formatSql(sql: string): string {
  try {
    return format(sql, {
      language: 'mysql',
      tabWidth: 2,
      keywordCase: 'upper',
      linesBetweenQueries: 2
    })
  } catch {
    return sql
  }
}

export function minifySql(sql: string): string {
  return sql
    .replace(/\s+/g, ' ')
    .replace(/\s*([(),;])\s*/g, '$1')
    .trim()
}
