<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown, ChevronRight, Plus, X, Link } from 'lucide-vue-next'
import { useQueryStore } from '@/stores/queryStore'
import { useDragDrop } from '@/composables/useDragDrop'
import { mockTables } from '@/mock/tables'
import { JOIN_TYPES } from '@/types'
import type { JoinType } from '@/types'

const store = useQueryStore()
const { activeDropTarget, onDragEnter, onDragLeave, onDrop } = useDragDrop()

const expanded = ref(true)

function handleDragOver(e: DragEvent) {
  e.preventDefault()
  onDragEnter('join')
}

function handleDragLeave() {
  onDragLeave()
}

function handleDrop(e: DragEvent) {
  e.preventDefault()
  const data = onDrop('join')
  if (data) {
    store.addJoin('INNER', data.table, store.mainTable, 'id', data.column)
  }
}

function handleAdd() {
  const otherTables = mockTables.filter(t => t.name !== store.mainTable)
  if (otherTables.length > 0) {
    store.addJoin('INNER', otherTables[0].name, store.mainTable, 'id', 'id')
  }
}

function getTableColumns(tableName: string) {
  const table = mockTables.find(t => t.name === tableName)
  return table?.columns || []
}
</script>

<template>
  <div
    class="bg-slate-800/50 rounded-lg border border-slate-700 overflow-hidden transition-all"
    :class="{ 'ring-2 ring-sky-500/50 border-sky-500': activeDropTarget === 'join' }"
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
        <Link class="w-4 h-4 text-purple-400" />
        <span class="text-sm font-medium text-slate-200">JOIN 关联</span>
        <span class="text-xs text-slate-500">({{ store.joins.length }})</span>
      </div>
      <button
        class="p-1 hover:bg-slate-700 rounded transition-colors"
        @click.stop="handleAdd"
        title="添加 JOIN"
      >
        <Plus class="w-4 h-4 text-slate-400" />
      </button>
    </div>
    <div v-show="expanded" class="p-3 space-y-2">
      <div
        v-if="store.joins.length === 0"
        class="text-sm text-slate-500 text-center py-4 border-2 border-dashed border-slate-700 rounded-lg"
      >
        拖拽字段到此处或点击 + 添加
      </div>
      <div
        v-for="join in store.joins"
        :key="join.id"
        class="flex flex-wrap items-center gap-2 bg-slate-900/50 rounded px-3 py-2 group"
      >
        <select
          class="bg-slate-800 text-sm text-emerald-400 font-mono border border-slate-700 rounded px-2 py-1.5 outline-none cursor-pointer"
          :value="join.type"
          @change="store.updateJoin(join.id, { type: ($event.target as HTMLSelectElement).value as JoinType })"
        >
          <option v-for="t in JOIN_TYPES" :key="t" :value="t">{{ t }}</option>
        </select>
        <span class="text-slate-400 text-sm">JOIN</span>
        <select
          class="bg-slate-800 text-sm text-sky-300 font-mono border border-slate-700 rounded px-2 py-1.5 outline-none cursor-pointer"
          :value="join.table"
          @change="store.updateJoin(join.id, { table: ($event.target as HTMLSelectElement).value })"
        >
          <option v-for="t in mockTables" :key="t.name" :value="t.name">{{ t.name }}</option>
        </select>
        <span class="text-slate-400 text-sm">ON</span>
        <select
          class="bg-slate-800 text-sm text-sky-300 font-mono border border-slate-700 rounded px-2 py-1.5 outline-none cursor-pointer"
          :value="join.leftTable"
          @change="store.updateJoin(join.id, { leftTable: ($event.target as HTMLSelectElement).value })"
        >
          <option :value="store.mainTable">{{ store.mainTable }}</option>
          <option v-for="j in store.joins.filter(x => x.id !== join.id)" :key="j.id" :value="j.table">{{ j.table }}</option>
        </select>
        <span class="text-slate-500 text-sm">.</span>
        <select
          class="bg-slate-800 text-sm text-amber-300 font-mono border border-slate-700 rounded px-2 py-1.5 outline-none cursor-pointer"
          :value="join.leftColumn"
          @change="store.updateJoin(join.id, { leftColumn: ($event.target as HTMLSelectElement).value })"
        >
          <option v-for="col in getTableColumns(join.leftTable)" :key="col.name" :value="col.name">{{ col.name }}</option>
        </select>
        <span class="text-slate-400 text-sm">=</span>
        <select
          class="bg-slate-800 text-sm text-sky-300 font-mono border border-slate-700 rounded px-2 py-1.5 outline-none cursor-pointer"
          :value="join.table"
          disabled
        >
          <option :value="join.table">{{ join.table }}</option>
        </select>
        <span class="text-slate-500 text-sm">.</span>
        <select
          class="bg-slate-800 text-sm text-amber-300 font-mono border border-slate-700 rounded px-2 py-1.5 outline-none cursor-pointer"
          :value="join.rightColumn"
          @change="store.updateJoin(join.id, { rightColumn: ($event.target as HTMLSelectElement).value })"
        >
          <option v-for="col in getTableColumns(join.table)" :key="col.name" :value="col.name">{{ col.name }}</option>
        </select>
        <button
          class="ml-auto p-1 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 rounded transition-all"
          @click="store.removeJoin(join.id)"
          title="删除"
        >
          <X class="w-4 h-4 text-red-400" />
        </button>
      </div>
    </div>
  </div>
</template>
