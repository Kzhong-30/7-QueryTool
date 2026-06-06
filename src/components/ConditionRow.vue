<script setup lang="ts">
import { computed } from 'vue'
import { X, Brackets } from 'lucide-vue-next'
import { useQueryStore } from '@/stores/queryStore'
import { mockTables } from '@/mock/tables'
import { COMPARISON_OPERATORS } from '@/types'
import type { WhereCondition, WhereLogic } from '@/types'

const props = defineProps<{
  condition: WhereCondition
  showLogic?: boolean
  depth?: number
}>()

const emit = defineEmits<{
  convertToGroup: [id: string]
}>()

const store = useQueryStore()

const currentDepth = computed(() => props.depth || 0)

const columns = computed(() => {
  const table = mockTables.find(t => t.name === props.condition.table)
  return table?.columns || []
})

function needsValue(operator: string | undefined): boolean {
  if (!operator) return true
  return operator !== 'IS NULL' && operator !== 'IS NOT NULL'
}
</script>

<template>
  <div class="flex items-center gap-2 group" :style="{ paddingLeft: `${currentDepth * 16}px` }">
    <select
      v-if="showLogic"
      class="bg-slate-800 text-xs text-purple-400 font-mono border border-slate-700 rounded px-2 py-1 outline-none cursor-pointer"
      :value="condition.logic || 'AND'"
      @change="store.updateWhereCondition(condition.id, { logic: ($event.target as HTMLSelectElement).value as WhereLogic })"
    >
      <option value="AND">AND</option>
      <option value="OR">OR</option>
    </select>
    <div v-else class="w-[52px]"></div>
    
    <select
      class="bg-slate-800 text-sm text-sky-300 font-mono border border-slate-700 rounded px-2 py-1.5 outline-none cursor-pointer"
      :value="condition.table || ''"
      @change="store.updateWhereCondition(condition.id, { table: ($event.target as HTMLSelectElement).value, column: undefined })"
    >
      <option value="">选择表</option>
      <option v-for="t in mockTables" :key="t.name" :value="t.name">{{ t.name }}</option>
    </select>
    <span class="text-slate-500">.</span>
    <select
      class="bg-slate-800 text-sm text-amber-300 font-mono border border-slate-700 rounded px-2 py-1.5 outline-none cursor-pointer min-w-[100px]"
      :value="condition.column || ''"
      @change="store.updateWhereCondition(condition.id, { column: ($event.target as HTMLSelectElement).value })"
    >
      <option value="">选择字段</option>
      <option v-for="col in columns" :key="col.name" :value="col.name">{{ col.name }}</option>
    </select>
    <select
      class="bg-slate-800 text-sm text-emerald-400 font-mono border border-slate-700 rounded px-2 py-1.5 outline-none cursor-pointer"
      :value="condition.operator || '='"
      @change="store.updateWhereCondition(condition.id, { operator: ($event.target as HTMLSelectElement).value })"
    >
      <option v-for="op in COMPARISON_OPERATORS" :key="op" :value="op">{{ op }}</option>
    </select>
    <input
      v-if="needsValue(condition.operator)"
      type="text"
      class="bg-slate-800 text-sm text-slate-200 font-mono border border-slate-700 rounded px-2 py-1.5 outline-none focus:border-sky-500 flex-1 min-w-[120px]"
      :value="condition.value || ''"
      placeholder="值"
      @input="store.updateWhereCondition(condition.id, { value: ($event.target as HTMLInputElement).value })"
    />
    <div v-else class="flex-1"></div>
    <button
      class="p-1 opacity-0 group-hover:opacity-100 hover:bg-sky-500/20 rounded transition-all"
      @click="emit('convertToGroup', condition.id)"
      title="转换为组"
    >
      <Brackets class="w-4 h-4 text-sky-400" />
    </button>
    <button
      class="p-1 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 rounded transition-all"
      @click="store.removeWhereCondition(condition.id)"
      title="删除"
    >
      <X class="w-4 h-4 text-red-400" />
    </button>
  </div>
</template>
