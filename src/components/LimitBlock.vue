<script setup lang="ts">
import { ref, watch } from 'vue'
import { ChevronDown, ChevronRight, X, List } from 'lucide-vue-next'
import { useQueryStore } from '@/stores/queryStore'

const store = useQueryStore()

const expanded = ref(true)
const count = ref(10)
const offset = ref(0)
const enabled = ref(false)

watch(enabled, (val) => {
  if (val) {
    store.setLimit(offset.value, count.value)
  } else {
    store.removeLimit()
  }
})

watch([count, offset], () => {
  if (enabled.value) {
    store.setLimit(offset.value, count.value)
  }
})

function removeLimit() {
  enabled.value = false
  store.removeLimit()
}
</script>

<template>
  <div
    class="bg-slate-800/50 rounded-lg border border-slate-700 overflow-hidden transition-all"
  >
    <div
      class="flex items-center justify-between px-3 py-2 bg-slate-800/80 cursor-pointer"
      @click="expanded = !expanded"
    >
      <div class="flex items-center gap-2">
        <component :is="expanded ? ChevronDown : ChevronRight" class="w-4 h-4 text-slate-400" />
        <List class="w-4 h-4 text-amber-400" />
        <span class="text-sm font-medium text-slate-200">LIMIT 限制</span>
        <span v-if="enabled" class="text-xs text-slate-500">({{ offset }}, {{ count }})</span>
      </div>
      <label class="flex items-center gap-2 cursor-pointer" @click.stop>
        <input
          type="checkbox"
          v-model="enabled"
          class="w-4 h-4 rounded border-slate-600 bg-slate-700 text-sky-500 focus:ring-sky-500 focus:ring-offset-slate-900"
        />
        <span class="text-xs text-slate-400">启用</span>
      </label>
    </div>
    <div v-show="expanded" class="p-3">
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2 flex-1">
          <span class="text-sm text-slate-400">OFFSET</span>
          <input
            type="number"
            v-model.number="offset"
            :disabled="!enabled"
            min="0"
            class="w-20 bg-slate-900/50 text-sm text-slate-200 font-mono border border-slate-700 rounded px-3 py-1.5 outline-none focus:border-sky-500 disabled:opacity-50"
          />
        </div>
        <div class="flex items-center gap-2 flex-1">
          <span class="text-sm text-slate-400">COUNT</span>
          <input
            type="number"
            v-model.number="count"
            :disabled="!enabled"
            min="1"
            class="w-20 bg-slate-900/50 text-sm text-slate-200 font-mono border border-slate-700 rounded px-3 py-1.5 outline-none focus:border-sky-500 disabled:opacity-50"
          />
        </div>
        <button
          v-if="enabled"
          class="p-1 hover:bg-red-500/20 rounded transition-all"
          @click="removeLimit"
          title="移除 LIMIT"
        >
          <X class="w-4 h-4 text-red-400" />
        </button>
      </div>
    </div>
  </div>
</template>
