<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown, ChevronRight, Plus, X, Filter, Brackets, CirclePlus } from 'lucide-vue-next'
import { useQueryStore } from '@/stores/queryStore'
import { useDragDrop } from '@/composables/useDragDrop'
import { mockTables } from '@/mock/tables'
import type { WhereCondition, WhereLogic } from '@/types'
import ConditionRow from './ConditionRow.vue'

const store = useQueryStore()
const { activeDropTarget, onDragEnter, onDragLeave, onDrop } = useDragDrop()

const expanded = ref(true)

function handleDragOver(e: DragEvent) {
  e.preventDefault()
  onDragEnter('where')
}

function handleDragLeave() {
  onDragLeave()
}

function handleDrop(e: DragEvent) {
  e.preventDefault()
  const data = onDrop('where')
  if (data) {
    store.addWhereCondition(data.table, data.column)
  }
}

function handleAddCondition() {
  const firstTable = mockTables[0]
  if (firstTable && firstTable.columns.length > 0) {
    store.addWhereCondition(firstTable.name, firstTable.columns[0].name)
  }
}

function handleAddGroup() {
  store.addWhereGroup('AND')
}

function convertToGroup(conditionId: string) {
  store.convertConditionToGroup(conditionId)
}

function addConditionToGroup(groupId: string) {
  const firstTable = mockTables[0]
  if (firstTable && firstTable.columns.length > 0) {
    const cond: WhereCondition = {
      id: Math.random().toString(36).substring(2, 11),
      type: 'condition',
      logic: 'AND',
      table: firstTable.name,
      column: firstTable.columns[0].name,
      operator: '=',
      value: ''
    }
    store.addConditionToGroup(groupId, cond)
  }
}

function addGroupToGroup(groupId: string) {
  const cond: WhereCondition = {
    id: Math.random().toString(36).substring(2, 11),
    type: 'group',
    logic: 'AND',
    children: []
  }
  store.addConditionToGroup(groupId, cond)
}

function updateGroupLogic(groupId: string, logic: WhereLogic) {
  store.updateWhereCondition(groupId, { logic })
}
</script>

<template>
  <div
    class="bg-slate-800/50 rounded-lg border border-slate-700 overflow-hidden transition-all"
    :class="{ 'ring-2 ring-sky-500/50 border-sky-500': activeDropTarget === 'where' }"
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
  >
    <div
      class="flex items-center justify-between px-3 py-2 bg-slate-800/80 cursor-pointer"
      @click="expanded = !expanded"
    >
      <div class="flex items-center gap-2">
        <component :is="expanded ? ChevronDown : ChevronRight" class="w-4 h-4 text-slate-400" />
        <Filter class="w-4 h-4 text-amber-400" />
        <span class="text-sm font-medium text-slate-200">WHERE 条件</span>
        <span class="text-xs text-slate-500">({{ store.whereConditions.length }})</span>
      </div>
      <div class="flex items-center gap-1">
        <button
          class="p-1 hover:bg-slate-700 rounded transition-colors"
          @click.stop="handleAddGroup"
          title="添加组"
        >
          <Brackets class="w-4 h-4 text-slate-400" />
        </button>
        <button
          class="p-1 hover:bg-slate-700 rounded transition-colors"
          @click.stop="handleAddCondition"
          title="添加条件"
        >
          <Plus class="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </div>
    <div v-show="expanded" class="p-3 space-y-2">
      <div
        v-if="store.whereConditions.length === 0"
        class="text-sm text-slate-500 text-center py-4 border-2 border-dashed border-slate-700 rounded-lg"
      >
        拖拽字段到此处或点击 + 添加
      </div>
      
      <template v-for="(cond, idx) in store.whereConditions" :key="cond.id">
        <ConditionRow
          v-if="cond.type === 'condition'"
          :condition="cond"
          :show-logic="idx > 0"
          @convert-to-group="convertToGroup"
        />
        <div v-else class="group relative">
          <div
            class="border-2 border-dashed border-slate-600 rounded-lg p-3 space-y-2 bg-slate-900/30"
          >
            <div class="flex items-center gap-2 mb-2">
              <select
                v-if="idx > 0"
                class="bg-slate-800 text-xs text-purple-400 font-mono border border-slate-700 rounded px-2 py-1 outline-none cursor-pointer"
                :value="cond.logic || 'AND'"
                @change="updateGroupLogic(cond.id, ($event.target as HTMLSelectElement).value as WhereLogic)"
              >
                <option value="AND">AND</option>
                <option value="OR">OR</option>
              </select>
              <div v-else class="w-[52px]"></div>
              <Brackets class="w-4 h-4 text-sky-400" />
              <span class="text-xs text-slate-400">条件组</span>
              <button
                class="ml-auto p-1 opacity-0 group-hover:opacity-100 hover:bg-sky-500/20 rounded transition-all"
                @click="addConditionToGroup(cond.id)"
                title="添加条件"
              >
                <CirclePlus class="w-4 h-4 text-sky-400" />
              </button>
              <button
                class="p-1 opacity-0 group-hover:opacity-100 hover:bg-amber-500/20 rounded transition-all"
                @click="addGroupToGroup(cond.id)"
                title="添加子组"
              >
                <Brackets class="w-4 h-4 text-amber-400" />
              </button>
              <button
                class="p-1 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 rounded transition-all"
                @click="store.removeWhereCondition(cond.id)"
                title="删除组"
              >
                <X class="w-4 h-4 text-red-400" />
              </button>
            </div>
            
            <div v-if="!cond.children || cond.children.length === 0" class="text-xs text-slate-500 text-center py-2">
              空组，点击 + 添加条件
            </div>
            
            <template v-for="(child, childIdx) in cond.children" :key="child.id">
              <ConditionRow
                v-if="child.type === 'condition'"
                :condition="child"
                :show-logic="childIdx > 0"
                :depth="1"
                @convert-to-group="convertToGroup"
              />
              <div v-else class="ml-4 border-2 border-dashed border-slate-600/70 rounded-lg p-2 space-y-1 bg-slate-900/40">
                <div class="flex items-center gap-2 mb-1">
                  <select
                    v-if="childIdx > 0"
                    class="bg-slate-800 text-xs text-purple-400 font-mono border border-slate-700 rounded px-1.5 py-0.5 outline-none cursor-pointer"
                    :value="child.logic || 'AND'"
                    @change="updateGroupLogic(child.id, ($event.target as HTMLSelectElement).value as WhereLogic)"
                  >
                    <option value="AND">AND</option>
                    <option value="OR">OR</option>
                  </select>
                  <div v-else class="w-[44px]"></div>
                  <Brackets class="w-3 h-3 text-sky-400" />
                  <span class="text-xs text-slate-500">子组</span>
                  <button
                    class="ml-auto p-0.5 hover:bg-red-500/20 rounded transition-all"
                    @click="store.removeWhereCondition(child.id)"
                    title="删除"
                  >
                    <X class="w-3 h-3 text-red-400" />
                  </button>
                </div>
                <div v-if="!child.children || child.children.length === 0" class="text-xs text-slate-600 text-center py-1">
                  空子组
                </div>
                <template v-for="(grandChild, gIdx) in child.children" :key="grandChild.id">
                  <ConditionRow
                    v-if="grandChild.type === 'condition'"
                    :condition="grandChild"
                    :show-logic="gIdx > 0"
                    :depth="2"
                    @convert-to-group="convertToGroup"
                  />
                </template>
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
