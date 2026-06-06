<script setup lang="ts">
import { computed, watch } from 'vue'
import { Eye, Wand2 } from 'lucide-vue-next'
import SelectBlock from './SelectBlock.vue'
import WhereBlock from './WhereBlock.vue'
import JoinBlock from './JoinBlock.vue'
import GroupByBlock from './GroupByBlock.vue'
import OrderByBlock from './OrderByBlock.vue'
import LimitBlock from './LimitBlock.vue'
import SqlEditor from './SqlEditor.vue'
import { useSqlGenerator } from '@/composables/useSqlGenerator'
import { useQueryStore } from '@/stores/queryStore'

const store = useQueryStore()
const { generatedSql } = useSqlGenerator()

const displaySql = computed(() => {
  if (store.showFormatted && store.formattedSql) {
    return store.formattedSql
  }
  return generatedSql.value
})

watch(generatedSql, () => {
  store.setShowFormatted(false)
})
</script>

<template>
  <div class="h-full flex flex-col">
    <div class="flex-1 overflow-y-auto p-4 space-y-3">
      <SelectBlock />
      <JoinBlock />
      <WhereBlock />
      <GroupByBlock />
      <OrderByBlock />
      <LimitBlock />
    </div>
    <div class="h-64 border-t border-slate-700 flex flex-col bg-slate-950">
      <div class="px-4 py-2 border-b border-slate-800 flex items-center gap-2 bg-slate-900">
        <div class="w-3 h-3 rounded-full bg-rose-500"></div>
        <div class="w-3 h-3 rounded-full bg-amber-500"></div>
        <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
        <span class="ml-2 text-xs text-slate-400 font-mono">query.sql</span>
        <div class="flex-1"></div>
        <button
          v-if="store.formattedSql"
          class="flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors"
          :class="store.showFormatted ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'"
          @click="store.toggleShowFormatted()"
          :title="store.showFormatted ? '显示原始 SQL' : '显示格式化 SQL'"
        >
          <component :is="store.showFormatted ? Wand2 : Eye" class="w-3.5 h-3.5" />
          <span>{{ store.showFormatted ? '已格式化' : '查看格式化' }}</span>
        </button>
      </div>
      <div class="flex-1 overflow-hidden">
        <SqlEditor :model-value="displaySql" :read-only="true" />
      </div>
    </div>
  </div>
</template>
