import { useQueryStore } from '@/stores/queryStore'
import type { DropTargetType } from '@/types'

export interface DragData {
  table: string
  column: string
}

export function useDragDrop() {
  const store = useQueryStore()

  const dragData = store.dragData
  const activeDropTarget = store.activeDropTarget

  function startDrag(table: string, column: string) {
    store.startDrag(table, column)
  }

  function endDrag() {
    store.endDrag()
  }

  function onDragEnter(target: DropTargetType) {
    store.setActiveDropTarget(target)
  }

  function onDragLeave() {
    store.setActiveDropTarget(null)
  }

  function onDrop(target: DropTargetType): DragData | null {
    return store.getDragDataAndClear()
  }

  return {
    dragData,
    activeDropTarget,
    startDrag,
    endDrag,
    onDragEnter,
    onDragLeave,
    onDrop
  }
}
