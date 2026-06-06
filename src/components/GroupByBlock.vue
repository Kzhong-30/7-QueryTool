<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown, ChevronRight, Plus, X, Layers } from 'lucide-vue-next'
import { useQueryStore } from '@/stores/queryStore'
import { useDragDrop } from '@/composables/useDragDrop'
import { mockTables } from '@/mock/tables'

const store = useQueryStore()
const { activeDropTarget, onDragEnter, onDragLeave, onDrop } = useDragDrop()

const expanded = ref(true)

function handleDragOver(e: DragEvent) {
  e.preventDefault()
  onDragEnter('groupBy')
}

function handleDragLeave() {
  onDragLeave()
}

function handleDrop(e: DragEvent) {
  e.preventDefault()
  const data = onDrop('groupBy')
  if (data) {
    store.addGroupBy(data.table, data.column)
  }
}

function handleAdd() {
  const firstTable = mockTables[0]
  if (firstTable && firstTable.columns.length > 0) {
    store.addGroupBy(firstTable.name, firstTable.columns[0].name)
  }
}
</script>

<template>
  <div
    class="bg-slate-800/50 rounded-lg border border-slate-700 overflow-hidden transition-all"
    :class="{ 'ring-2 ring-sky-500/50 border-sky-500': activeDropTarget === 'groupBy' }"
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
        <Layers class="w-4 h-4 text-cyan-400" />
        <span class="text-sm font-medium text-slate-200">GROUP BY 分组</span>
        <span class="text-xs text-slate-500">({{ store.groupBy.length }})</span>
      </div>
      <button
        class="p-1 hover:bg-slate-700 rounded transition-colors"
        @click.stop="handleAdd"
        title="添加分组"
      >
        <Plus class="w-4 h-4 text-slate-400" />
      </button>
    </div>
    <div v-show="expanded" class="p-3 space-y-2">
      <div
        v-if="store.groupBy.length === 0"
        class="text-sm text-slate-500 text-center py-4 border-2 border-dashed border-slate-700 rounded-lg"
      >
        拖拽字段到此处或点击 + 添加
      </div>
      <div
        v-for="(item, idx) in store.groupBy"
        :key="`${item.table}-${item.column}`"
        class="flex items-center gap-2 bg-slate-900/50 rounded px-3 py-2 group"
      >
        <span v-if="idx > 0" class="text-slate-500 text-sm">,</span>
        <div v-else class="w-3"></div>
        <select
          class="bg-transparent text-sm text-sky-300 font-mono border-none outline-none cursor-pointer"
          :value="item.table"
          @change="(e) => {
            const newTable = (e.target as HTMLSelectElement).value
            const newCol = mockTables.find(t => t.name === newTable)?.columns[0]?.name || ''
            store.updateGroupByItem(item.table, item.column, newTable, newCol)
          }"
        >
          <option v-for="t in mockTables" :key="t.name" :value="t.name">{{ t.name }}</option>
        </select>
        <span class="text-slate-500 text-sm">.</span>
        <select
          class="bg-transparent text-sm text-amber-300 font-mono border-none outline-none cursor-pointer flex-1"
          :value="item.column"
          @change="(e) => {
            const newCol = (e.target as HTMLSelectElement).value
            store.updateGroupByItem(item.table, item.column, item.table, newCol)
          }"
        >
          <option
            v-for="col in mockTables.find(t => t.name === item.table)?.columns || []"
            :key="col.name"
            :value="col.name"
          >{{ col.name }}</option>
        </select>
        <button
          class="ml-auto p-1 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 rounded transition-all"
          @click="store.removeGroupBy(item.table, item.column)"
          title="删除"
        >
          <X class="w-4 h-4 text-red-400" />
        </button>
      </div>
    </div>
  </div>
</template>
