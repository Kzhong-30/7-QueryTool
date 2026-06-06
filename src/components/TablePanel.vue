<script setup lang="ts">
import { ref } from 'vue'
import { Database, ChevronDown, ChevronRight, Key } from 'lucide-vue-next'
import { mockTables } from '@/mock/tables'
import { useDragDrop } from '@/composables/useDragDrop'
import type { Table, Column } from '@/types'

const { startDrag, endDrag } = useDragDrop()

const expandedTables = ref<Set<string>>(new Set(mockTables.map(t => t.name)))

function toggleTable(tableName: string) {
  if (expandedTables.value.has(tableName)) {
    expandedTables.value.delete(tableName)
  } else {
    expandedTables.value.add(tableName)
  }
}

function handleDragStart(e: DragEvent, table: string, column: string) {
  startDrag(table, column)
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('text/plain', JSON.stringify({ table, column }))
  }
}

function handleDragEnd() {
  endDrag()
}

function isIdColumn(col: Column): boolean {
  return col.name === 'id' || col.name.endsWith('_id')
}
</script>

<template>
  <div class="h-full flex flex-col bg-slate-900 border-r border-slate-700">
    <div class="px-4 py-3 border-b border-slate-700 flex items-center gap-2">
      <Database class="w-5 h-5 text-sky-400" />
      <h2 class="text-sm font-semibold text-slate-100">数据库表</h2>
    </div>
    <div class="flex-1 overflow-y-auto p-2">
      <div v-for="table in mockTables" :key="table.name" class="mb-1">
        <div
          class="flex items-center gap-1.5 px-2 py-1.5 rounded hover:bg-slate-800 cursor-pointer transition-colors"
          @click="toggleTable(table.name)"
        >
          <component
            :is="expandedTables.has(table.name) ? ChevronDown : ChevronRight"
            class="w-4 h-4 text-slate-400"
          />
          <Database class="w-4 h-4 text-amber-400" />
          <span class="text-sm text-slate-200 font-medium">{{ table.name }}</span>
        </div>
        <div
          v-show="expandedTables.has(table.name)"
          class="ml-6 mt-0.5 space-y-0.5"
        >
          <div
            v-for="col in table.columns"
            :key="col.name"
            class="flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-800 cursor-grab active:cursor-grabbing transition-colors group"
            draggable="true"
            @dragstart="handleDragStart($event, table.name, col.name)"
            @dragend="handleDragEnd"
            :title="`${col.name} (${col.type})`"
          >
            <Key v-if="isIdColumn(col)" class="w-3.5 h-3.5 text-amber-500" />
            <div
              v-else
              class="w-3.5 h-3.5 rounded-sm flex items-center justify-center text-[10px] font-mono text-slate-400 border border-slate-600"
            >
              {{ col.type.startsWith('INT') ? '#' : col.type.startsWith('VARCHAR') ? 'T' : col.type.startsWith('DECIMAL') ? '$' : '~' }}
            </div>
            <span class="text-sm text-slate-300 group-hover:text-sky-300 transition-colors">{{ col.name }}</span>
            <span class="text-xs text-slate-500 font-mono ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
              {{ col.type }}
            </span>
          </div>
        </div>
      </div>
    </div>
    <div class="px-4 py-2 border-t border-slate-700 text-xs text-slate-500">
      拖拽字段到查询区
    </div>
  </div>
</template>
