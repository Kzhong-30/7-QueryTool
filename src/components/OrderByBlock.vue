<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown, ChevronRight, Plus, X, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-vue-next'
import { useQueryStore } from '@/stores/queryStore'
import { useDragDrop } from '@/composables/useDragDrop'
import { mockTables } from '@/mock/tables'
import type { OrderDirection } from '@/types'

const store = useQueryStore()
const { activeDropTarget, onDragEnter, onDragLeave, onDrop } = useDragDrop()

const expanded = ref(true)

function handleDragOver(e: DragEvent) {
  e.preventDefault()
  onDragEnter('orderBy')
}

function handleDragLeave() {
  onDragLeave()
}

function handleDrop(e: DragEvent) {
  e.preventDefault()
  const data = onDrop('orderBy')
  if (data) {
    store.addOrderBy(data.table, data.column, 'ASC')
  }
}

function handleAdd() {
  const firstTable = mockTables[0]
  if (firstTable && firstTable.columns.length > 0) {
    store.addOrderBy(firstTable.name, firstTable.columns[0].name, 'ASC')
  }
}

function toggleDirection(id: string, current: OrderDirection) {
  store.updateOrderBy(id, { direction: current === 'ASC' ? 'DESC' : 'ASC' })
}
</script>

<template>
  <div
    class="bg-slate-800/50 rounded-lg border border-slate-700 overflow-hidden transition-all"
    :class="{ 'ring-2 ring-sky-500/50 border-sky-500': activeDropTarget === 'orderBy' }"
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
        <ArrowUpDown class="w-4 h-4 text-rose-400" />
        <span class="text-sm font-medium text-slate-200">ORDER BY 排序</span>
        <span class="text-xs text-slate-500">({{ store.orderBy.length }})</span>
      </div>
      <button
        class="p-1 hover:bg-slate-700 rounded transition-colors"
        @click.stop="handleAdd"
        title="添加排序"
      >
        <Plus class="w-4 h-4 text-slate-400" />
      </button>
    </div>
    <div v-show="expanded" class="p-3 space-y-2">
      <div
        v-if="store.orderBy.length === 0"
        class="text-sm text-slate-500 text-center py-4 border-2 border-dashed border-slate-700 rounded-lg"
      >
        拖拽字段到此处或点击 + 添加
      </div>
      <div
        v-for="(item, idx) in store.orderBy"
        :key="item.id"
        class="flex items-center gap-2 bg-slate-900/50 rounded px-3 py-2 group"
      >
        <span v-if="idx > 0" class="text-slate-500 text-sm">,</span>
        <div v-else class="w-3"></div>
        <select
          class="bg-transparent text-sm text-sky-300 font-mono border-none outline-none cursor-pointer"
          :value="item.table"
          @change="store.updateOrderBy(item.id, { table: ($event.target as HTMLSelectElement).value })"
        >
          <option v-for="t in mockTables" :key="t.name" :value="t.name">{{ t.name }}</option>
        </select>
        <span class="text-slate-500 text-sm">.</span>
        <select
          class="bg-transparent text-sm text-amber-300 font-mono border-none outline-none cursor-pointer flex-1"
          :value="item.column"
          @change="store.updateOrderBy(item.id, { column: ($event.target as HTMLSelectElement).value })"
        >
          <option
            v-for="col in mockTables.find(t => t.name === item.table)?.columns || []"
            :key="col.name"
            :value="col.name"
          >{{ col.name }}</option>
        </select>
        <button
          class="p-1 hover:bg-slate-700 rounded transition-colors"
          @click="toggleDirection(item.id, item.direction)"
          :title="item.direction === 'ASC' ? '升序' : '降序'"
        >
          <ArrowUp v-if="item.direction === 'ASC'" class="w-4 h-4 text-emerald-400" />
          <ArrowDown v-else class="w-4 h-4 text-rose-400" />
        </button>
        <span
          class="text-xs font-mono px-1.5 py-0.5 rounded"
          :class="item.direction === 'ASC' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'"
        >
          {{ item.direction }}
        </span>
        <button
          class="ml-auto p-1 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 rounded transition-all"
          @click="store.removeOrderBy(item.id)"
          title="删除"
        >
          <X class="w-4 h-4 text-red-400" />
        </button>
      </div>
    </div>
  </div>
</template>
