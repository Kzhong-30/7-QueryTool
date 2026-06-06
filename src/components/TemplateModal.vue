<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { X, Save, FolderOpen, Trash2, Calendar } from 'lucide-vue-next'
import { useQueryStore } from '@/stores/queryStore'
import type { QueryTemplate } from '@/types'

const props = defineProps<{
  mode: 'save' | 'load'
}>()

const emit = defineEmits<{
  close: []
}>()

const store = useQueryStore()
const templateName = ref('')
const templates = ref<QueryTemplate[]>([])
const error = ref('')

onMounted(() => {
  if (props.mode === 'load') {
    templates.value = store.loadTemplates()
  }
})

function handleSave() {
  if (!templateName.value.trim()) {
    error.value = '请输入模板名称'
    return
  }
  store.saveTemplate(templateName.value.trim())
  emit('close')
}

function handleLoad(template: QueryTemplate) {
  store.applyTemplate(template)
  emit('close')
}

function handleDelete(id: string, e: Event) {
  e.stopPropagation()
  if (confirm('确定要删除这个模板吗？')) {
    store.deleteTemplate(id)
    templates.value = store.loadTemplates()
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<template>
  <div class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" @click.self="emit('close')">
    <div class="bg-slate-800 rounded-xl shadow-2xl w-full max-w-md border border-slate-700 overflow-hidden animate-[fadeIn_0.2s_ease-out]">
      <div class="flex items-center justify-between px-5 py-4 border-b border-slate-700">
        <div class="flex items-center gap-2">
          <component :is="mode === 'save' ? Save : FolderOpen" class="w-5 h-5 text-sky-400" />
          <h3 class="text-lg font-semibold text-slate-100">
            {{ mode === 'save' ? '保存查询模板' : '加载查询模板' }}
          </h3>
        </div>
        <button
          class="p-1.5 hover:bg-slate-700 rounded-lg transition-colors"
          @click="emit('close')"
        >
          <X class="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <div class="p-5">
        <div v-if="mode === 'save'">
          <div class="mb-4">
            <label class="block text-sm font-medium text-slate-300 mb-2">模板名称</label>
            <input
              v-model="templateName"
              type="text"
              class="w-full bg-slate-900 text-slate-200 border border-slate-700 rounded-lg px-4 py-2.5 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
              placeholder="输入模板名称..."
              @keyup.enter="handleSave"
            />
            <p v-if="error" class="mt-1.5 text-sm text-rose-400">{{ error }}</p>
          </div>
          <div class="flex justify-end gap-3">
            <button
              class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium rounded-lg transition-colors"
              @click="emit('close')"
            >
              取消
            </button>
            <button
              class="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium rounded-lg transition-colors"
              @click="handleSave"
            >
              保存
            </button>
          </div>
        </div>

        <div v-else>
          <div v-if="templates.length === 0" class="text-center py-8">
            <FolderOpen class="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p class="text-slate-400 text-sm">暂无保存的模板</p>
          </div>
          <div v-else class="space-y-2 max-h-80 overflow-y-auto">
            <div
              v-for="t in templates"
              :key="t.id"
              class="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg hover:bg-slate-700/50 cursor-pointer group transition-colors"
              @click="handleLoad(t)"
            >
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-slate-200 truncate">{{ t.name }}</p>
                <p class="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <Calendar class="w-3 h-3" />
                  {{ formatDate(t.createdAt) }}
                </p>
              </div>
              <button
                class="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 rounded transition-all"
                @click="handleDelete(t.id, $event)"
                title="删除"
              >
                <Trash2 class="w-4 h-4 text-red-400" />
              </button>
            </div>
          </div>
          <div class="flex justify-end mt-4">
            <button
              class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium rounded-lg transition-colors"
              @click="emit('close')"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
