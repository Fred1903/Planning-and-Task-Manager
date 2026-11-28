import { useDraggable, useDroppable } from '@dnd-kit/core';
import { dragSourceId, type DragSource, type DropTarget } from './drag-data';

/** Makes an element draggable onto calendar drop targets. Spread `dragProps` on the handle. */
export function useCalendarDraggable(source: DragSource) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: dragSourceId(source), data: source });
  return { ref: setNodeRef, dragProps: { ...attributes, ...listeners }, isDragging };
}

export function useCalendarDroppable(id: string, target: DropTarget) {
  const { setNodeRef, isOver } = useDroppable({ id, data: target });
  return { ref: setNodeRef, isOver };
}
