<script setup lang="ts">
import Toolbar from '@/components/Toolbar.vue'
import TablePanel from '@/components/TablePanel.vue'
import QueryBuilder from '@/components/QueryBuilder.vue'
import ResultPreview from '@/components/ResultPreview.vue'
</script>

<template>
  <div class="h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
    <Toolbar />
    <div class="flex-1 flex overflow-hidden">
      <div class="w-64 flex-shrink-0">
        <TablePanel />
      </div>
      <div class="flex-1 min-w-0 bg-slate-900/50">
        <QueryBuilder />
      </div>
      <div class="w-96 flex-shrink-0">
        <ResultPreview />
      </div>
    </div>
  </div>
</template>
