import { useState, type ReactNode } from 'react';
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { getSlotMinutes, snapDropStart } from '@todoapp/shared';
import {
  DRAG_ACTIVATION_DISTANCE_PX,
  DRAG_SNAP_MINUTES,
  TOUCH_DRAG_DELAY_MS,
  TOUCH_DRAG_TOLERANCE_PX,
} from '../../../config/constants';
import { useTodoActions } from '../../../hooks/use-todos';
import { dragSourceTodo, isDragSource, isDropTarget, type DragSource } from './drag-data';
import styles from './calendar-dnd.module.css';

/** New start time for a drop: a time on hour grids, unchanged (undefined) or none (null) elsewhere. */
function dropStart(event: DragEndEvent, source: DragSource): string | null | undefined {
  const target = event.over?.data.current;
  const translated = event.active.rect.current.translated;
  if (!isDropTarget(target) || event.over === null) return undefined;
  if (target.kind === 'day') return target.keepTime ? undefined : null;
  if (translated === null) return undefined;
  return snapDropStart({
    offsetRatio: (translated.top - event.over.rect.top) / event.over.rect.height,
    startHour: target.startHour,
    hourCount: target.hourCount,
    slotMinutes: getSlotMinutes(dragSourceTodo(source)),
    snapMinutes: DRAG_SNAP_MINUTES,
  });
}

/** Drag and drop of to-dos between days and time slots, in every calendar view. */
export function CalendarDndProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<DragSource | null>(null);
  const { moveInstance, scheduleTodo } = useTodoActions();
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: DRAG_ACTIVATION_DISTANCE_PX } }),
    useSensor(TouchSensor, { activationConstraint: { delay: TOUCH_DRAG_DELAY_MS, tolerance: TOUCH_DRAG_TOLERANCE_PX } }),
  );

  function handleDragStart(event: DragStartEvent) {
    const source = event.active.data.current;
    setActive(isDragSource(source) ? source : null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActive(null);
    const source = event.active.data.current;
    const target = event.over?.data.current;
    if (!isDragSource(source) || !isDropTarget(target)) return;
    const start = dropStart(event, source);
    if (source.kind === 'instance') {
      void moveInstance(source.instance, target.day, start);
    } else {
      void scheduleTodo(source.todo.id, target.day, start ?? null);
    }
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={() => setActive(null)}>
      {children}
      <DragOverlay dropAnimation={null}>
        {active && (
          <div className={styles.preview} style={{ '--category-color': active.color }}>
            {dragSourceTodo(active).title}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
