<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown, ChevronRight, Plus, X, ListPlus } from 'lucide-vue-next'
import { useQueryStore } from '@/stores/queryStore'
import { useDragDrop } from '@/composables/useDragDrop'
import { mockTables } from '@/mock/tables'
import { AGGREGATE_FUNCTIONS } from '@/types'
import type { AggregateFunction } from '@/types'

const store = useQueryStore()
const { activeDropTarget, onDragEnter, onDragLeave, onDrop } = useDragDrop()

const expanded = ref(true)

function handleDragOver(e: DragEvent) {
  e.preventDefault()
  onDragEnter('select')
}

function handleDragLeave() {
  onDragLeave()
}

function handleDrop(e: DragEvent) {
  e.preventDefault()
  const data = onDrop('select')
  if (data) {
    store.addSelectItem(data.table, data.column)
  }
}

function handleAdd() {
  const firstTable = mockTables[0]
  if (firstTable && firstTable.columns.length > 0) {
    store.addSelectItem(firstTable.name, firstTable.columns[0].name)
  }
}
</script>

<template>
  <div
    class="bg-slate-800/50 rounded-lg border border-slate-700 overflow-hidden transition-all"
    :class="{ 'ring-2 ring-sky-500/50 border-sky-500': activeDropTarget === 'select' }"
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
        <ListPlus class="w-4 h-4 text-sky-400" />
        <span class="text-sm font-medium text-slate-200">SELECT 字段</span>
        <span class="text-xs text-slate-500">({{ store.selectItems.length }})</span>
      </div>
      <button
        class="p-1 hover:bg-slate-700 rounded transition-colors"
        @click.stop="handleAdd"
        title="添加字段"
      >
        <Plus class="w-4 h-4 text-slate-400" />
      </button>
    </div>
    <div v-show="expanded" class="p-3 space-y-2">
      <div
        v-if="store.selectItems.length === 0"
        class="text-sm text-slate-500 text-center py-4 border-2 border-dashed border-slate-700 rounded-lg"
      >
        拖拽字段到此处或点击 + 添加
      </div>
      <div
        v-for="item in store.selectItems"
        :key="item.id"
        class="flex items-center gap-2 bg-slate-900/50 rounded px-3 py-2 group"
      >
        <select
          class="bg-transparent text-sm text-emerald-400 font-mono border-none outline-none cursor-pointer"
          :value="item.aggregate || ''"
          @change="store.updateSelectItem(item.id, { aggregate: ($event.target as HTMLSelectElement).value as AggregateFunction || undefined })"
        >
          <option v-for="agg in AGGREGATE_FUNCTIONS" :key="agg" :value="agg">
            {{ agg || '无' }}
          </option>
        </select>
        <span class="text-slate-500 text-sm font-mono">(</span>
        <select
          class="bg-transparent text-sm text-sky-300 font-mono border-none outline-none cursor-pointer"
          :value="item.table"
          @change="store.updateSelectItem(item.id, { table: ($event.target as HTMLSelectElement).value })"
        >
          <option v-for="t in mockTables" :key="t.name" :value="t.name">{{ t.name }}</option>
        </select>
        <span class="text-slate-500 text-sm">.</span>
        <select
          class="bg-transparent text-sm text-amber-300 font-mono border-none outline-none cursor-pointer flex-1"
          :value="item.column"
          @change="store.updateSelectItem(item.id, { column: ($event.target as HTMLSelectElement).value })"
        >
          <option
            v-for="col in mockTables.find(t => t.name === item.table)?.columns || []"
            :key="col.name"
            :value="col.name"
          >{{ col.name }}</option>
        </select>
        <span v-if="item.aggregate" class="text-slate-500 text-sm font-mono">)</span>
        <span v-if="item.aggregate || item.alias" class="text-slate-400 text-sm">AS</span>
        <input
          v-if="item.aggregate || item.alias"
          type="text"
          class="bg-transparent text-sm text-rose-300 font-mono border border-slate-700 rounded px-2 py-0.5 w-24 outline-none focus:border-sky-500"
          :value="item.alias || ''"
          placeholder="别名"
          @input="store.updateSelectItem(item.id, { alias: ($event.target as HTMLInputElement).value || undefined })"
        />
        <button
          class="ml-auto p-1 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 rounded transition-all"
          @click="store.removeSelectItem(item.id)"
          title="删除"
        >
          <X class="w-4 h-4 text-red-400" />
        </button>
      </div>
    </div>
  </div>
</template>
