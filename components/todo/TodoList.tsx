/**
 * TodoList コンポーネント
 * タスクリスト表示、ドラッグ&ドロップ、仮想化、アニメーション効果、空状態表示
 * 要件: 3.2, 3.5, 6.4
 */

import React, { useMemo, useCallback, useState, useRef, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FixedSizeList as List } from 'react-window';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { clsx } from 'clsx';
import { Todo } from '../../lib/types';
import { TodoItem } from './TodoItem';
import { 
  sortTodosByDueDate, 
  sortTodosByDueDatePriority,
  calculateDueDateUrgencyScore 
} from '../../lib/due-date-utils';
import { Button } from '../ui/button';

// ソート方法の型定義
export type TodoSortMethod = 'manual' | 'due-date' | 'due-date-priority' | 'urgency' | 'created' | 'title';

export interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, updates: Partial<Todo>) => void;
  onReorder?: (todos: Todo[]) => void;
  className?: string;
  enableVirtualization?: boolean;
  itemHeight?: number;
  maxHeight?: number;
  sortMethod?: TodoSortMethod;
  onSortMethodChange?: (method: TodoSortMethod) => void;
  showSortControls?: boolean;
}

// 仮想化用のアイテムコンポーネント
interface VirtualizedItemProps {
  index: number;
  style: React.CSSProperties;
  data: {
    todos: Todo[];
    onToggle: (id: string) => void;
    onDelete: (id: string) => void;
    onEdit: (id: string, updates: Partial<Todo>) => void;
    isDragEnabled: boolean;
  };
}

const VirtualizedItem: React.FC<VirtualizedItemProps> = memo(({ index, style, data }) => {
  const { todos, onToggle, onDelete, onEdit, isDragEnabled } = data;
  const todo = todos[index];

  if (!todo) return null;

  return (
    <div style={style} className="px-1">
      <SortableItem
        todo={todo}
        onToggle={() => onToggle(todo.id)}
        onDelete={() => onDelete(todo.id)}
        onEdit={(updates) => onEdit(todo.id, updates)}
        isDragEnabled={isDragEnabled}
      />
    </div>
  );
});

// ソート可能なアイテムコンポーネント
interface SortableItemProps {
  todo: Todo;
  onToggle: () => void;
  onDelete: () => void;
  onEdit: (updates: Partial<Todo>) => void;
  isDragEnabled?: boolean;
}

const SortableItem: React.FC<SortableItemProps> = memo(({
  todo,
  onToggle,
  onDelete,
  onEdit,
  isDragEnabled = true,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: todo.id,
    disabled: !isDragEnabled
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        'mb-2 last:mb-0',
        isDragging && 'opacity-50 z-50'
      )}
      {...(isDragEnabled ? attributes : {})}
    >
      <div className="relative group">
        {/* ドラッグハンドル - 手動ソート時のみ表示 */}
        {isDragEnabled && (
          <button
            {...listeners}
            className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            aria-label="タスクを移動"
          >
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 8h16M4 16h16"
              />
            </svg>
          </button>
        )}
        
        {/* TodoItem */}
        <div className={clsx(isDragEnabled ? 'pl-8' : 'pl-0')}>
          <TodoItem
            todo={todo}
            onToggle={onToggle}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        </div>
      </div>
    </div>
  );
});

// 空状態コンポーネント
const EmptyState: React.FC<{ message?: string }> = memo(({ 
  message = "タスクがありません" 
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="flex flex-col items-center justify-center py-12 px-4 text-center"
  >
    <div className="w-16 h-16 mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
      <svg
        className="w-8 h-8 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
        />
      </svg>
    </div>
    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
      {message}
    </h3>
    <p className="text-gray-500 dark:text-gray-400 max-w-sm">
      新しいタスクを作成して、効率的にタスクを管理しましょう。
    </p>
  </motion.div>
));

/**
 * ソートコントロールコンポーネント
 */
interface SortControlsProps {
  sortMethod: TodoSortMethod;
  onSortMethodChange: (method: TodoSortMethod) => void;
}

const SortControls: React.FC<SortControlsProps> = memo(({ sortMethod, onSortMethodChange }) => {
  const sortOptions: { value: TodoSortMethod; label: string; icon: string }[] = [
    { value: 'manual', label: '手動', icon: '↕️' },
    { value: 'due-date', label: '期限順', icon: '📅' },
    { value: 'due-date-priority', label: '緊急度順', icon: '⚡' },
    { value: 'urgency', label: '重要度順', icon: '🔥' },
    { value: 'created', label: '作成順', icon: '🕒' },
    { value: 'title', label: '名前順', icon: '🔤' },
  ];

  return (
    <div className="flex items-center gap-2 mb-4 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        並び順:
      </span>
      <div className="flex flex-wrap gap-1">
        {sortOptions.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={sortMethod === option.value ? 'default' : 'ghost'}
            onClick={() => onSortMethodChange(option.value)}
            className="text-xs"
          >
            <span className="mr-1">{option.icon}</span>
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
});

/**
 * TodoList メインコンポーネント
 * 要件 3.2: ドラッグ&ドロップによる並び替え機能
 * 要件 3.5: アニメーション効果の実装（Framer Motion）
 * 要件 6.4: 仮想化による大量データの効率的表示
 * 要件 2.2, 2.5: 期限によるタスクの自動ソート機能
 */
export const TodoList: React.FC<TodoListProps> = memo(({
  todos,
  onToggle,
  onDelete,
  onEdit,
  onReorder,
  className,
  enableVirtualization = false,
  itemHeight = 120,
  maxHeight = 600,
  sortMethod = 'manual',
  onSortMethodChange,
  showSortControls = true,
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [localTodos, setLocalTodos] = useState<Todo[]>(todos);
  const listRef = useRef<List>(null);

  // ソート済みのTodosを計算
  const sortedTodos = useMemo(() => {
    switch (sortMethod) {
      case 'due-date':
        return sortTodosByDueDate(localTodos, 'asc');
      case 'due-date-priority':
        return sortTodosByDueDatePriority(localTodos);
      case 'urgency':
        return [...localTodos].sort((a, b) => {
          const scoreA = calculateDueDateUrgencyScore(a);
          const scoreB = calculateDueDateUrgencyScore(b);
          return scoreB - scoreA; // 高いスコアが先
        });
      case 'created':
        return [...localTodos].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      case 'title':
        return [...localTodos].sort((a, b) => a.title.localeCompare(b.title, 'ja'));
      case 'manual':
      default:
        return localTodos;
    }
  }, [localTodos, sortMethod]);

  // todosが変更されたらlocalTodosを更新
  useEffect(() => {
    setLocalTodos(todos);
  }, [todos]);

  // ドラッグ&ドロップのセンサー設定
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // ドラッグ開始時の処理
  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  }, []);

  // ドラッグ終了時の処理
  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;

    // 手動ソート以外では並び替えを無効化
    if (sortMethod !== 'manual') {
      setActiveId(null);
      return;
    }

    if (over && active.id !== over.id) {
      const oldIndex = localTodos.findIndex((todo) => todo.id === active.id);
      const newIndex = localTodos.findIndex((todo) => todo.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newTodos = arrayMove(localTodos, oldIndex, newIndex);
        setLocalTodos(newTodos);
        onReorder?.(newTodos);
      }
    }

    setActiveId(null);
  }, [localTodos, onReorder, sortMethod]);

  // アクティブなアイテムを取得
  const activeItem = useMemo(() => {
    return activeId ? sortedTodos.find((todo) => todo.id === activeId) : null;
  }, [activeId, sortedTodos]);

  // 仮想化用のデータ
  const itemData = useMemo(() => ({
    todos: sortedTodos,
    onToggle,
    onDelete,
    onEdit,
    isDragEnabled,
  }), [sortedTodos, onToggle, onDelete, onEdit, isDragEnabled]);

  // ドラッグ&ドロップの有効/無効
  const isDragEnabled = sortMethod === 'manual';

  // 空状態の判定
  if (sortedTodos.length === 0) {
    return (
      <div className={clsx('w-full', className)}>
        <EmptyState />
      </div>
    );
  }

  // 仮想化が有効で大量のデータがある場合
  if (enableVirtualization && sortedTodos.length > 50) {
    return (
      <div className={clsx('w-full', className)}>
        {/* ソートコントロール */}
        {showSortControls && onSortMethodChange && (
          <SortControls 
            sortMethod={sortMethod} 
            onSortMethodChange={onSortMethodChange} 
          />
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={isDragEnabled ? handleDragStart : undefined}
          onDragEnd={isDragEnabled ? handleDragEnd : undefined}
        >
          <SortableContext
            items={sortedTodos.map((todo) => todo.id)}
            strategy={verticalListSortingStrategy}
            disabled={!isDragEnabled}
          >
            <div
              className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
              style={{ height: Math.min(maxHeight, sortedTodos.length * itemHeight) }}
            >
              <List
                ref={listRef}
                height={Math.min(maxHeight, sortedTodos.length * itemHeight)}
                itemCount={sortedTodos.length}
                itemSize={itemHeight}
                itemData={itemData}
                className="scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600"
              >
                {VirtualizedItem}
              </List>
            </div>
          </SortableContext>

          {isDragEnabled && (
            <DragOverlay>
              {activeItem ? (
                <div className="transform rotate-3 shadow-lg">
                  <TodoItem
                    todo={activeItem}
                    onToggle={() => {}}
                    onDelete={() => {}}
                    onEdit={() => {}}
                  />
                </div>
              ) : null}
            </DragOverlay>
          )}
        </DndContext>
      </div>
    );
  }

  // 通常の表示（アニメーション付き）
  return (
    <div className={clsx('w-full space-y-2', className)}>
      {/* ソートコントロール */}
      {showSortControls && onSortMethodChange && (
        <SortControls 
          sortMethod={sortMethod} 
          onSortMethodChange={onSortMethodChange} 
        />
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={isDragEnabled ? handleDragStart : undefined}
        onDragEnd={isDragEnabled ? handleDragEnd : undefined}
      >
        <SortableContext
          items={sortedTodos.map((todo) => todo.id)}
          strategy={verticalListSortingStrategy}
          disabled={!isDragEnabled}
        >
          <AnimatePresence mode="popLayout">
            {sortedTodos.map((todo, index) => (
              <motion.div
                key={todo.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ 
                  opacity: 1, 
                  y: 0, 
                  scale: 1,
                  transition: {
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                    delay: index * 0.05,
                  }
                }}
                exit={{ 
                  opacity: 0, 
                  y: -20, 
                  scale: 0.95,
                  transition: {
                    duration: 0.2,
                  }
                }}
                whileHover={{ 
                  scale: 1.02,
                  transition: { duration: 0.2 }
                }}
                className="transform-gpu"
              >
                <SortableItem
                  todo={todo}
                  onToggle={() => onToggle(todo.id)}
                  onDelete={() => onDelete(todo.id)}
                  onEdit={(updates) => onEdit(todo.id, updates)}
                  isDragEnabled={isDragEnabled}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </SortableContext>

        {isDragEnabled && (
          <DragOverlay>
            {activeItem ? (
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: 1.05 }}
                className="transform rotate-2 shadow-2xl"
              >
                <TodoItem
                  todo={activeItem}
                  onToggle={() => {}}
                  onDelete={() => {}}
                  onEdit={() => {}}
                />
              </motion.div>
            ) : null}
          </DragOverlay>
        )}
      </DndContext>
    </div>
  );
});

TodoList.displayName = 'TodoList';