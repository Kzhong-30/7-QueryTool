<script setup lang="ts">
import { Table, Loader2, AlertCircle } from 'lucide-vue-next'
import { useQueryStore } from '@/stores/queryStore'

const store = useQueryStore()
</script>

<template>
  <div class="h-full flex flex-col bg-slate-900 border-l border-slate-700">
    <div class="px-4 py-3 border-b border-slate-700 flex items-center gap-2">
      <Table class="w-5 h-5 text-emerald-400" />
      <h2 class="text-sm font-semibold text-slate-100">查询结果</h2>
      <span
        v-if="store.queryResult"
        class="ml-auto text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded"
      >
        {{ store.queryResult.rows.length }} 行
      </span>
    </div>
    <div class="flex-1 overflow-auto">
      <div v-if="store.isExecuting" class="h-full flex items-center justify-center">
        <div class="flex flex-col items-center gap-3 text-slate-400">
          <Loader2 class="w-8 h-8 animate-spin text-sky-400" />
          <span class="text-sm">执行中...</span>
        </div>
      </div>
      <div v-else-if="!store.queryResult" class="h-full flex items-center justify-center">
        <div class="flex flex-col items-center gap-3 text-slate-500 px-6 text-center">
          <AlertCircle class="w-10 h-10 text-slate-600" />
          <div>
            <p class="text-sm">暂无数据</p>
            <p class="text-xs mt-1">点击「执行查询」按钮查看结果</p>
          </div>
        </div>
      </div>
      <div v-else class="min-w-max">
        <table class="w-full text-sm">
          <thead class="sticky top-0 z-10">
            <tr class="bg-slate-800">
              <th class="px-3 py-2 text-left text-xs font-semibold text-slate-300 border-b border-slate-700 bg-slate-800">
                #
              </th>
              <th
                v-for="col in store.queryResult.columns"
                :key="col"
                class="px-3 py-2 text-left text-xs font-semibold text-slate-300 border-b border-slate-700 bg-slate-800 whitespace-nowrap"
              >
                {{ col }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, idx) in store.queryResult.rows"
              :key="idx"
              class="border-b border-slate-800 hover:bg-slate-800/50 transition-colors"
              :class="{ 'bg-slate-800/30': idx % 2 === 1 }"
            >
              <td class="px-3 py-2 text-slate-500 font-mono text-xs border-r border-slate-800">
                {{ idx + 1 }}
              </td>
              <td
                v-for="col in store.queryResult.columns"
                :key="col"
                class="px-3 py-2 text-slate-200 font-mono text-xs whitespace-nowrap"
              >
                <span
                  v-if="typeof row[col] === 'number'"
                  class="text-amber-300"
                >{{ row[col] }}</span>
                <span
                  v-else-if="typeof row[col] === 'boolean'"
                  :class="row[col] ? 'text-emerald-400' : 'text-rose-400'"
                >{{ row[col] }}</span>
                <span v-else class="text-slate-300">{{ row[col] ?? 'NULL' }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
