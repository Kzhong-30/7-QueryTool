import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  SelectItem,
  WhereCondition,
  JoinItem,
  OrderByItem,
  QueryState,
  QueryResult,
  QueryTemplate,
  AggregateFunction,
  JoinType,
  OrderDirection,
  WhereLogic
} from '@/types'
import { generateMockResult } from '@/mock/results'

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

export const useQueryStore = defineStore('query', () => {
  const selectItems = ref<SelectItem[]>([])
  const whereConditions = ref<WhereCondition[]>([])
  const joins = ref<JoinItem[]>([])
  const groupBy = ref<{ table: string; column: string }[]>([])
  const orderBy = ref<OrderByItem[]>([])
  const limit = ref<{ offset: number; count: number } | null>(null)
  const mainTable = ref<string>('users')
  const queryResult = ref<QueryResult | null>(null)
  const isExecuting = ref(false)
  const formattedSql = ref<string | null>(null)
  const showFormatted = ref(false)
  const dragData = ref<{ table: string; column: string } | null>(null)
  const activeDropTarget = ref<string | null>(null)

  const queryState = computed<QueryState>(() => ({
    selectItems: selectItems.value,
    whereConditions: whereConditions.value,
    joins: joins.value,
    groupBy: groupBy.value,
    orderBy: orderBy.value,
    limit: limit.value,
    mainTable: mainTable.value
  }))

  function addSelectItem(table: string, column: string, aggregate?: AggregateFunction, alias?: string) {
    selectItems.value.push({
      id: generateId(),
      table,
      column,
      aggregate,
      alias
    })
  }

  function removeSelectItem(id: string) {
    const idx = selectItems.value.findIndex(s => s.id === id)
    if (idx > -1) selectItems.value.splice(idx, 1)
  }

  function updateSelectItem(id: string, updates: Partial<SelectItem>) {
    const item = selectItems.value.find(s => s.id === id)
    if (item) Object.assign(item, updates)
  }

  function addWhereCondition(
    table: string,
    column: string,
    operator: string = '=',
    value: string = '',
    logic: WhereLogic = 'AND'
  ): WhereCondition {
    const condition: WhereCondition = {
      id: generateId(),
      type: 'condition',
      logic,
      table,
      column,
      operator,
      value
    }
    whereConditions.value.push(condition)
    return condition
  }

  function addWhereGroup(logic: WhereLogic = 'AND'): WhereCondition {
    const group: WhereCondition = {
      id: generateId(),
      type: 'group',
      logic,
      children: []
    }
    whereConditions.value.push(group)
    return group
  }

  function _findConditionById(id: string, conditions: WhereCondition[]): WhereCondition | null {
    for (const cond of conditions) {
      if (cond.id === id) return cond
      if (cond.type === 'group' && cond.children) {
        const found = _findConditionById(id, cond.children)
        if (found) return found
      }
    }
    return null
  }

  function _findParentCondition(id: string, conditions: WhereCondition[], parent: WhereCondition | null = null): { parent: WhereCondition | null; index: number } | null {
    for (let i = 0; i < conditions.length; i++) {
      if (conditions[i].id === id) {
        return { parent, index: i }
      }
      if (conditions[i].type === 'group' && conditions[i].children) {
        const found = _findParentCondition(id, conditions[i].children, conditions[i])
        if (found) return found
      }
    }
    return null
  }

  function addConditionToGroup(groupId: string, condition: WhereCondition) {
    const group = _findConditionById(groupId, whereConditions.value)
    if (group && group.type === 'group' && group.children) {
      group.children.push(condition)
    }
  }

  function convertConditionToGroup(conditionId: string) {
    const cond = _findConditionById(conditionId, whereConditions.value)
    if (!cond || cond.type !== 'condition') return

    const group: WhereCondition = {
      id: generateId(),
      type: 'group',
      logic: cond.logic || 'AND',
      children: [
        {
          ...cond,
          id: generateId(),
          logic: undefined
        }
      ]
    }

    const result = _findParentCondition(conditionId, whereConditions.value)
    if (result) {
      const list = result.parent ? (result.parent.children || []) : whereConditions.value
      list.splice(result.index, 1, group)
    }
  }

  function removeWhereCondition(id: string) {
    const result = _findParentCondition(id, whereConditions.value)
    if (result) {
      const list = result.parent ? (result.parent.children || []) : whereConditions.value
      list.splice(result.index, 1)
    }
  }

  function updateWhereCondition(id: string, updates: Partial<WhereCondition>) {
    const cond = _findConditionById(id, whereConditions.value)
    if (cond) Object.assign(cond, updates)
  }

  function addJoin(
    type: JoinType = 'INNER',
    table: string = '',
    leftTable: string = mainTable.value,
    leftColumn: string = 'id',
    rightColumn: string = 'id'
  ) {
    joins.value.push({
      id: generateId(),
      type,
      table,
      leftTable,
      leftColumn,
      rightColumn
    })
  }

  function removeJoin(id: string) {
    const idx = joins.value.findIndex(j => j.id === id)
    if (idx > -1) joins.value.splice(idx, 1)
  }

  function updateJoin(id: string, updates: Partial<JoinItem>) {
    const item = joins.value.find(j => j.id === id)
    if (item) Object.assign(item, updates)
  }

  function addGroupBy(table: string, column: string) {
    if (!groupBy.value.some(g => g.table === table && g.column === column)) {
      groupBy.value.push({ table, column })
    }
  }

  function updateGroupByItem(oldTable: string, oldColumn: string, newTable: string, newColumn: string) {
    const idx = groupBy.value.findIndex(g => g.table === oldTable && g.column === oldColumn)
    if (idx > -1 && !groupBy.value.some(g => g.table === newTable && g.column === newColumn)) {
      groupBy.value[idx] = { table: newTable, column: newColumn }
    }
  }

  function removeGroupBy(table: string, column: string) {
    const idx = groupBy.value.findIndex(g => g.table === table && g.column === column)
    if (idx > -1) groupBy.value.splice(idx, 1)
  }

  function addOrderBy(table: string, column: string, direction: OrderDirection = 'ASC') {
    orderBy.value.push({
      id: generateId(),
      table,
      column,
      direction
    })
  }

  function removeOrderBy(id: string) {
    const idx = orderBy.value.findIndex(o => o.id === id)
    if (idx > -1) orderBy.value.splice(idx, 1)
  }

  function updateOrderBy(id: string, updates: Partial<OrderByItem>) {
    const item = orderBy.value.find(o => o.id === id)
    if (item) Object.assign(item, updates)
  }

  function setLimit(offset: number, count: number) {
    limit.value = { offset, count }
  }

  function removeLimit() {
    limit.value = null
  }

  function setMainTable(table: string) {
    mainTable.value = table
  }

  function setFormattedSql(sql: string) {
    formattedSql.value = sql
  }

  function clearFormattedSql() {
    formattedSql.value = null
  }

  function toggleShowFormatted() {
    showFormatted.value = !showFormatted.value
  }

  function setShowFormatted(value: boolean) {
    showFormatted.value = value
  }

  function startDrag(table: string, column: string) {
    dragData.value = { table, column }
  }

  function endDrag() {
    dragData.value = null
    activeDropTarget.value = null
  }

  function setActiveDropTarget(target: string | null) {
    activeDropTarget.value = target
  }

  function getDragDataAndClear() {
    const data = dragData.value
    endDrag()
    return data
  }

  async function executeQuery() {
    isExecuting.value = true
    await new Promise(resolve => setTimeout(resolve, 500))
    queryResult.value = generateMockResult(selectItems.value, limit.value)
    isExecuting.value = false
  }

  function clearAll() {
    selectItems.value = []
    whereConditions.value = []
    joins.value = []
    groupBy.value = []
    orderBy.value = []
    limit.value = null
    queryResult.value = null
    formattedSql.value = null
    showFormatted.value = false
    dragData.value = null
    activeDropTarget.value = null
  }

  function saveTemplate(name: string) {
    const templates = loadTemplates()
    const newTemplate: QueryTemplate = {
      id: generateId(),
      name,
      queryState: JSON.parse(JSON.stringify(queryState.value)),
      createdAt: new Date().toISOString()
    }
    templates.push(newTemplate)
    localStorage.setItem('sql_templates', JSON.stringify(templates))
    return newTemplate
  }

  function loadTemplates(): QueryTemplate[] {
    const stored = localStorage.getItem('sql_templates')
    return stored ? JSON.parse(stored) : []
  }

  function deleteTemplate(id: string) {
    const templates = loadTemplates().filter(t => t.id !== id)
    localStorage.setItem('sql_templates', JSON.stringify(templates))
  }

  function applyTemplate(template: QueryTemplate) {
    const state = template.queryState
    selectItems.value = JSON.parse(JSON.stringify(state.selectItems))
    whereConditions.value = JSON.parse(JSON.stringify(state.whereConditions))
    joins.value = JSON.parse(JSON.stringify(state.joins))
    groupBy.value = JSON.parse(JSON.stringify(state.groupBy))
    orderBy.value = JSON.parse(JSON.stringify(state.orderBy))
    limit.value = state.limit ? JSON.parse(JSON.stringify(state.limit)) : null
    mainTable.value = state.mainTable
    queryResult.value = null
  }

  return {
    selectItems,
    whereConditions,
    joins,
    groupBy,
    orderBy,
    limit,
    mainTable,
    queryResult,
    isExecuting,
    formattedSql,
    showFormatted,
    dragData,
    activeDropTarget,
    queryState,
    addSelectItem,
    removeSelectItem,
    updateSelectItem,
    addWhereCondition,
    addWhereGroup,
    addConditionToGroup,
    convertConditionToGroup,
    removeWhereCondition,
    updateWhereCondition,
    addJoin,
    removeJoin,
    updateJoin,
    addGroupBy,
    updateGroupByItem,
    removeGroupBy,
    addOrderBy,
    removeOrderBy,
    updateOrderBy,
    setLimit,
    removeLimit,
    setMainTable,
    setFormattedSql,
    clearFormattedSql,
    toggleShowFormatted,
    setShowFormatted,
    startDrag,
    endDrag,
    setActiveDropTarget,
    getDragDataAndClear,
    executeQuery,
    clearAll,
    saveTemplate,
    loadTemplates,
    deleteTemplate,
    applyTemplate
  }
})
