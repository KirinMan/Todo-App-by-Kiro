/**
 * TodoItem コンポーネント
 * 個別タスクの表示、編集、削除機能を提供
 * モバイル対応とタッチジェスチャー（スワイプ削除）をサポート
 * 要件: 1.3, 1.4, 1.5, 2.1, 2.3, 3.4
 */

import React, { useState, useRef, useEffect, memo, useCallback, useMemo } from 'react';
import { clsx } from 'clsx';
import { Todo, Priority } from '../../lib/types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Modal } from '../ui/modal';
import { useSwipeToDelete } from '../../hooks/useTouchGestures';
import { useBreakpoint } from '../layout/MobileLayout';
import { useKeyboardShortcuts, createTaskShortcuts } from '../../hooks/useKeyboardShortcuts';
import { useFocusManagement } from '../../hooks/useFocusManagement';
import { createAriaAttributes, createScreenReaderText } from '../../lib/accessibility-utils';
import { ScreenReaderOnly, TaskActionAnnouncer } from '../ui/screen-reader-support';
import { 
  getDueDateStatus, 
  getDueDateStatusLabel, 
  getDueDateStatusStyles,
  getDaysUntilDue 
} from '../../lib/due-date-utils';

export interface TodoItemProps {
  todo: Todo;
  onToggle: () => void;
  onDelete: () => void;
  onEdit: (updates: Partial<Todo>) => void;
}

/**
 * 優先度に応じたバッジのバリアント取得
 */
const getPriorityVariant = (priority: Priority): 'danger' | 'warning' | 'default' => {
  switch (priority) {
    case 'high':
      return 'danger';
    case 'medium':
      return 'warning';
    case 'low':
    default:
      return 'default';
  }
};

/**
 * 優先度の日本語表示
 */
const getPriorityLabel = (priority: Priority): string => {
  switch (priority) {
    case 'high':
      return '高';
    case 'medium':
      return '中';
    case 'low':
      return '低';
    default:
      return '低';
  }
};

/**
 * 期限表示用のフォーマット関数
 */
const formatDueDateDisplay = (dueDate: Date): string => {
  const daysUntil = getDaysUntilDue(dueDate);
  const status = getDueDateStatus(dueDate);
  
  if (status === 'overdue') {
    const overdueDays = Math.abs(daysUntil);
    return `${overdueDays}日遅れ`;
  }
  
  if (status === 'due-today') {
    return '今日まで';
  }
  
  if (status === 'due-tomorrow') {
    return '明日まで';
  }
  
  if (status === 'due-this-week') {
    return `あと${daysUntil}日`;
  }
  
  return dueDate.toLocaleDateString('ja-JP');
};

export const TodoItem: React.FC<TodoItemProps> = memo(({
  todo,
  onToggle,
  onDelete,
  onEdit,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description || '');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [lastAction, setLastAction] = useState<'completed' | 'uncompleted' | 'updated' | 'deleted' | null>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // レスポンシブブレークポイント
  const { isMobile } = useBreakpoint();
  
  // スワイプ削除機能（モバイルのみ）
  const swipeToDelete = useSwipeToDelete(() => {
    setShowDeleteModal(true);
  }, 100);
  
  // フォーカス管理
  const { focusFirst, focusNext, focusPrevious } = useFocusManagement(containerRef, {
    enabled: true,
    trapFocus: isEditing
  });

  // キーボードショートカット
  const taskShortcuts = useMemo(() => createTaskShortcuts({
    toggle: () => {
      onToggle();
      setLastAction(todo.completed ? 'uncompleted' : 'completed');
    },
    edit: () => setIsEditing(true),
    delete: () => setShowDeleteModal(true),
    moveUp: () => {
      // 親コンポーネントで実装される移動機能
      const event = new CustomEvent('moveTaskUp', { detail: { todoId: todo.id } });
      document.dispatchEvent(event);
    },
    moveDown: () => {
      // 親コンポーネントで実装される移動機能
      const event = new CustomEvent('moveTaskDown', { detail: { todoId: todo.id } });
      document.dispatchEvent(event);
    }
  }), [todo.id, todo.completed, onToggle]);

  useKeyboardShortcuts({
    shortcuts: taskShortcuts,
    enabled: !isEditing,
    target: containerRef.current
  });

  // 編集モードに入った時にフォーカスを設定
  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

  /**
   * 編集の保存処理
   * 要件 1.3: タスク編集機能
   */
  const handleSaveEdit = useCallback(() => {
    const trimmedTitle = editTitle.trim();
    const trimmedDescription = editDescription.trim();
    
    if (trimmedTitle) {
      onEdit({
        title: trimmedTitle,
        description: trimmedDescription || undefined,
      });
      setLastAction('updated');
    }
    setIsEditing(false);
  }, [editTitle, editDescription, onEdit]);

  /**
   * 編集のキャンセル処理
   */
  const handleCancelEdit = useCallback(() => {
    setEditTitle(todo.title);
    setEditDescription(todo.description || '');
    setIsEditing(false);
  }, [todo.title, todo.description]);

  /**
   * キーボードイベントの処理
   */
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSaveEdit();
    } else if (event.key === 'Escape') {
      handleCancelEdit();
    }
  }, [handleSaveEdit, handleCancelEdit]);

  /**
   * 削除確認処理
   * 要件 1.5: タスク削除機能
   */
  const handleDeleteConfirm = useCallback(() => {
    setLastAction('deleted');
    onDelete();
    setShowDeleteModal(false);
  }, [onDelete]);

  /**
   * タスクのダブルクリックで編集モードに切り替え
   */
  const handleDoubleClick = useCallback(() => {
    if (!isEditing) {
      setIsEditing(true);
    }
  }, [isEditing]);

  // 期限状態の取得 - メモ化で計算コストを削減
  const dueDateStatus = useMemo(() => getDueDateStatus(todo.dueDate), [todo.dueDate]);
  const dueDateStyles = useMemo(() => getDueDateStatusStyles(dueDateStatus), [dueDateStatus]);
  const isUrgent = useMemo(() => ['overdue', 'due-today', 'due-tomorrow'].includes(dueDateStatus), [dueDateStatus]);

  // スクリーンリーダー用のテキスト生成
  const screenReaderText = useMemo(() => {
    return createScreenReaderText({
      object: `タスク: ${todo.title}`,
      state: todo.completed ? '完了済み' : '未完了',
      action: isEditing ? '編集中' : undefined
    });
  }, [todo.title, todo.completed, isEditing]);

  // ARIA属性の生成
  const ariaAttributes = useMemo(() => createAriaAttributes({
    label: screenReaderText,
    expanded: isEditing,
    selected: false,
    busy: false,
    level: 2
  }), [screenReaderText, isEditing]);

  return (
    <>
      {/* タスクアクションのアナウンス */}
      {lastAction && (
        <TaskActionAnnouncer
          action={lastAction}
          taskTitle={todo.title}
          additionalInfo={
            lastAction === 'completed' ? '完了リストに移動されました' :
            lastAction === 'uncompleted' ? 'タスクリストに戻されました' :
            undefined
          }
        />
      )}
      {/* スワイプ削除のコンテナ（モバイルのみ） */}
      <div 
        ref={containerRef}
        className={clsx(
          'relative overflow-hidden',
          isMobile && 'touch-pan-y' // 垂直スクロールを許可
        )}
      >
        {/* 削除ボタン（スワイプで表示） */}
        {isMobile && swipeToDelete.isRevealed && (
          <div className="absolute right-0 top-0 h-full flex items-center bg-red-500 px-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={swipeToDelete.onDelete}
              className="text-white hover:text-white hover:bg-red-600 p-2"
              aria-label="削除"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </Button>
          </div>
        )}

        {/* メインコンテンツ */}
        <div
          ref={isMobile ? swipeToDelete.ref : containerRef}
          className={clsx(
            'group relative flex items-start bg-white dark:bg-gray-800 rounded-lg border shadow-sm transition-all duration-200',
            // レスポンシブなパディング
            isMobile ? 'gap-2 p-3' : 'gap-3 p-4',
            // ホバー効果（デスクトップのみ）
            !isMobile && 'hover:shadow-md',
            // 完了状態のスタイル
            todo.completed && 'opacity-75',
            // 期限に基づく視覚的警告表示
            !todo.completed && isUrgent && dueDateStyles.bgColor,
            !todo.completed && isUrgent && dueDateStyles.borderColor,
            !todo.completed && !isUrgent && 'border-gray-200 dark:border-gray-700',
            // 期限切れタスクの特別なスタイル
            dueDateStatus === 'overdue' && !todo.completed && 'ring-2 ring-red-200 dark:ring-red-800 animate-pulse',
            // フォーカススタイル
            'focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2'
          )}
          style={isMobile ? {
            transform: `translateX(${swipeToDelete.swipeOffset}px)`,
            transition: swipeToDelete.gestureState.isSwiping ? 'none' : 'transform 0.3s ease-out'
          } : undefined}
          onDoubleClick={!isMobile ? handleDoubleClick : undefined}
          onClick={isMobile ? handleDoubleClick : undefined}
          role="listitem"
          tabIndex={0}
          {...ariaAttributes}
        >
          {/* スクリーンリーダー用の追加情報 */}
          <ScreenReaderOnly>
            {todo.description && `説明: ${todo.description}`}
            {todo.dueDate && `期限: ${formatDueDateDisplay(todo.dueDate)}`}
            優先度: {getPriorityLabel(todo.priority)}
            カテゴリ: {todo.category.name}
          </ScreenReaderOnly>
          {/* 完了チェックボックス - 要件 1.4 */}
          <button
            onClick={() => {
              onToggle();
              setLastAction(todo.completed ? 'uncompleted' : 'completed');
            }}
            className={clsx(
              'flex-shrink-0 rounded border-2 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
              // レスポンシブなサイズ
              isMobile ? 'w-6 h-6 mt-0.5' : 'w-5 h-5 mt-0.5',
              todo.completed
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'border-gray-300 dark:border-gray-600 hover:border-blue-500'
            )}
            {...createAriaAttributes({
              label: todo.completed ? 'タスクを未完了にする' : 'タスクを完了にする',
              checked: todo.completed,
              describedBy: `task-${todo.id}-details`
            })}
            role="checkbox"
          >
            {todo.completed && (
              <svg
                className={clsx(
                  'fill-current',
                  isMobile ? 'w-4 h-4 m-0.5' : 'w-3 h-3 m-0.5'
                )}
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </button>

          {/* メインコンテンツ */}
          <div className="flex-1 min-w-0">
            {/* タイトル部分 */}
            {isEditing ? (
              <div className={clsx('space-y-2', isMobile && 'space-y-3')}>
                <Input
                  ref={editInputRef}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="タスクのタイトル"
                  className={clsx(isMobile ? 'text-base py-3' : 'text-base')}
                />
                <Input
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="説明（オプション）"
                  className={clsx(isMobile ? 'text-sm py-2' : 'text-sm')}
                />
                <div className={clsx('flex gap-2', isMobile && 'flex-col')}>
                  <Button
                    size={isMobile ? 'md' : 'sm'}
                    onClick={handleSaveEdit}
                    disabled={!editTitle.trim()}
                    className={isMobile ? 'w-full' : ''}
                  >
                    保存
                  </Button>
                  <Button
                    size={isMobile ? 'md' : 'sm'}
                    variant="secondary"
                    onClick={handleCancelEdit}
                    className={isMobile ? 'w-full' : ''}
                  >
                    キャンセル
                  </Button>
                </div>
              </div>
            ) : (
              <div className={clsx(isMobile ? 'space-y-2' : 'space-y-2')}>
                {/* タイトル */}
                <h3
                  className={clsx(
                    'font-medium text-gray-900 dark:text-gray-100',
                    isMobile ? 'text-base cursor-pointer' : 'text-base cursor-pointer',
                    todo.completed && 'line-through text-gray-500 dark:text-gray-400'
                  )}
                  onClick={() => setIsEditing(true)}
                >
                  {todo.title}
                </h3>

                {/* 説明 */}
                {todo.description && (
                  <p
                    className={clsx(
                      'text-gray-600 dark:text-gray-300 cursor-pointer',
                      isMobile ? 'text-sm' : 'text-sm',
                      todo.completed && 'line-through text-gray-400 dark:text-gray-500'
                    )}
                    onClick={() => setIsEditing(true)}
                  >
                    {todo.description}
                  </p>
                )}

                {/* メタデータ（優先度、カテゴリ、期限） - 要件 2.1, 2.3 */}
                <div className={clsx(
                  'flex items-center gap-2',
                  isMobile ? 'flex-wrap' : 'flex-wrap'
                )}>
                  {/* 優先度バッジ */}
                  <Badge
                    variant={getPriorityVariant(todo.priority)}
                    size={isMobile ? 'sm' : 'sm'}
                  >
                    {isMobile ? getPriorityLabel(todo.priority) : `優先度: ${getPriorityLabel(todo.priority)}`}
                  </Badge>

                  {/* カテゴリバッジ */}
                  <Badge
                    variant="secondary"
                    size={isMobile ? 'sm' : 'sm'}
                    className="border"
                    style={{
                      borderColor: todo.category.color,
                      backgroundColor: `${todo.category.color}20`,
                      color: todo.category.color,
                    }}
                  >
                    {todo.category.name}
                  </Badge>

                  {/* 期限表示 - 強化された視覚的警告 */}
                  {todo.dueDate && (
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={dueDateStyles.badgeVariant}
                        size="sm"
                        className={clsx(
                          'font-medium',
                          dueDateStatus === 'overdue' && !todo.completed && 'animate-pulse',
                          isUrgent && !todo.completed && 'ring-1 ring-current'
                        )}
                      >
                        <span className="flex items-center gap-1">
                          {/* 緊急度アイコン */}
                          {dueDateStatus === 'overdue' && !todo.completed && (
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          )}
                          {dueDateStatus === 'due-today' && !todo.completed && (
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                            </svg>
                          )}
                          {getDueDateStatusLabel(dueDateStatus)}: {formatDueDateDisplay(todo.dueDate)}
                        </span>
                      </Badge>
                      
                      {/* 期限切れの追加警告 */}
                      {dueDateStatus === 'overdue' && !todo.completed && (
                        <span className="text-xs text-red-600 dark:text-red-400 font-medium animate-pulse">
                          要対応
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* アクションボタン */}
        {!isEditing && (
          <div className="flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsEditing(true)}
              aria-label="タスクを編集"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowDeleteModal(true)}
              aria-label="タスクを削除"
              className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </Button>
          </div>
        )}
      </div>

      {/* 削除確認モーダル - 要件 1.5 */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="タスクの削除"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-300">
            「{todo.title}」を削除してもよろしいですか？
            <br />
            この操作は取り消せません。
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setShowDeleteModal(false)}
            >
              キャンセル
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteConfirm}
            >
              削除
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
});

TodoItem.displayName = 'TodoItem';