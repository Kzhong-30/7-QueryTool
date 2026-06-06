<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import { EditorView, basicSetup } from 'codemirror'
import { sql, MySQL } from '@codemirror/lang-sql'
import { EditorState } from '@codemirror/state'
import { keymap } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { syntaxHighlighting, HighlightStyle } from '@codemirror/language'
import { tags } from '@lezer/highlight'

const props = defineProps<{
  modelValue: string
  readOnly?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const editorRef = ref<HTMLDivElement | null>(null)
let editorView: EditorView | null = null

const myHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: '#c792ea' },
  { tag: tags.string, color: '#c3e88d' },
  { tag: tags.number, color: '#f78c6c' },
  { tag: tags.comment, color: '#676e95', fontStyle: 'italic' },
  { tag: tags.operator, color: '#89ddff' },
  { tag: tags.punctuation, color: '#89ddff' },
  { tag: tags.function(tags.variableName), color: '#82aaff' },
  { tag: tags.typeName, color: '#ffcb6b' },
  { tag: tags.propertyName, color: '#f07178' },
  { tag: tags.className, color: '#ffcb6b' },
  { tag: tags.variableName, color: '#f07178' },
  { tag: tags.definition(tags.variableName), color: '#82aaff' }
])

const darkTheme = EditorView.theme({
  '&': {
    height: '100%',
    backgroundColor: '#0f172a',
    color: '#e2e8f0',
    fontSize: '13px',
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace"
  },
  '.cm-content': {
    padding: '16px',
    lineHeight: '1.6'
  },
  '.cm-cursor': {
    borderLeftColor: '#0ea5e9',
    borderLeftWidth: '2px'
  },
  '.cm-gutters': {
    backgroundColor: '#0f172a',
    color: '#475569',
    borderRight: '1px solid #1e293b',
    paddingRight: '8px'
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(56, 189, 248, 0.1)'
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    color: '#94a3b8'
  },
  '.cm-selectionBackground, ::selection': {
    backgroundColor: 'rgba(56, 189, 248, 0.2) !important'
  },
  '.cm-tooltip': {
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '6px'
  },
  '.cm-scroller': {
    overflow: 'auto',
    scrollbarWidth: 'thin'
  }
}, { dark: true })

onMounted(() => {
  if (!editorRef.value) return

  const updateListener = EditorView.updateListener.of((update) => {
    if (update.docChanged) {
      emit('update:modelValue', update.state.doc.toString())
    }
  })

  const extensions = [
    basicSetup,
    history(),
    keymap.of([...defaultKeymap, ...historyKeymap]),
    sql({ dialect: MySQL }),
    syntaxHighlighting(myHighlightStyle),
    darkTheme,
    updateListener
  ]

  if (props.readOnly) {
    extensions.push(EditorView.editable.of(false))
    extensions.push(EditorView.contentAttributes.of({ spellcheck: 'false' }))
  }

  const state = EditorState.create({
    doc: props.modelValue,
    extensions
  })

  editorView = new EditorView({
    state,
    parent: editorRef.value
  })
})

watch(() => props.modelValue, (newVal) => {
  if (editorView && newVal !== editorView.state.doc.toString()) {
    editorView.dispatch({
      changes: {
        from: 0,
        to: editorView.state.doc.length,
        insert: newVal
      }
    })
  }
})

onUnmounted(() => {
  if (editorView) {
    editorView.destroy()
    editorView = null
  }
})
</script>

<template>
  <div ref="editorRef" class="h-full w-full overflow-hidden"></div>
</template>
