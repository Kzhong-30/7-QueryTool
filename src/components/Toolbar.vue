<script setup lang="ts">
import { ref } from 'vue'
import { Play, Trash2, Wand2, Save, Download, FolderOpen, Database } from 'lucide-vue-next'
import { useQueryStore } from '@/stores/queryStore'
import { useSqlGenerator } from '@/composables/useSqlGenerator'
import { formatSql } from '@/utils/sqlFormatter'
import TemplateModal from './TemplateModal.vue'
import { mockTables } from '@/mock/tables'

const store = useQueryStore()
const { generatedSql } = useSqlGenerator()

const showSaveModal = ref(false)
const showLoadModal = ref(false)

async function handleExecute() {
  await store.executeQuery()
}

function handleClear() {
  if (confirm('确定要清空所有查询条件吗？')) {
    store.clearAll()
  }
}

function handleFormat() {
  store.setFormattedSql(formatSql(generatedSql.value))
  store.setShowFormatted(true)
}

function handleExport() {
  const blob = new Blob([generatedSql.value], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `query_${Date.now()}.sql`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="h-14 bg-slate-900 border-b border-slate-700 px-4 flex items-center gap-3">
    <div class="flex items-center gap-2 mr-4">
      <Database class="w-6 h-6 text-sky-400" />
      <h1 class="text-lg font-bold text-slate-100">SQL 构建器</h1>
    </div>
    
    <div class="flex items-center gap-2 mr-4">
      <span class="text-xs text-slate-400">主表:</span>
      <select
        class="bg-slate-800 text-sm text-sky-300 font-mono border border-slate-700 rounded px-3 py-1.5 outline-none cursor-pointer hover:border-slate-600 transition-colors"
        :value="store.mainTable"
        @change="store.setMainTable(($event.target as HTMLSelectElement).value)"
      >
        <option v-for="t in mockTables" :key="t.name" :value="t.name">{{ t.name }}</option>
      </select>
    </div>

    <div class="flex-1"></div>

    <div class="flex items-center gap-1">
      <button
        class="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium rounded-lg transition-all hover:shadow-lg hover:shadow-sky-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="store.isExecuting"
        @click="handleExecute"
      >
        <Play class="w-4 h-4" />
        执行查询
      </button>
      
      <button
        class="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-all hover:shadow-md active:scale-95"
        @click="handleClear"
      >
        <Trash2 class="w-4 h-4" />
        清空
      </button>
      
      <button
        class="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-all hover:shadow-md active:scale-95"
        @click="handleFormat"
        title="格式化 SQL"
      >
        <Wand2 class="w-4 h-4" />
        格式化
      </button>
      
      <div class="w-px h-6 bg-slate-700 mx-1"></div>
      
      <button
        class="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-all hover:shadow-md active:scale-95"
        @click="showSaveModal = true"
      >
        <Save class="w-4 h-4" />
        保存模板
      </button>
      
      <button
        class="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-all hover:shadow-md active:scale-95"
        @click="showLoadModal = true"
      >
        <FolderOpen class="w-4 h-4" />
        加载模板
      </button>
      
      <button
        class="flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg transition-all hover:shadow-lg hover:shadow-emerald-500/20 active:scale-95"
        @click="handleExport"
      >
        <Download class="w-4 h-4" />
        导出 SQL
      </button>
    </div>

    <TemplateModal
      v-if="showSaveModal"
      mode="save"
      @close="showSaveModal = false"
    />
    <TemplateModal
      v-if="showLoadModal"
      mode="load"
      @close="showLoadModal = false"
    />
  </div>
</template>
