/**
 * フィルター機能付きTodoアプリケーション
 * 実際のストアと連携した完全なTodoアプリケーション
 * モバイルファーストのレスポンシブデザイン対応
 * 要件: 4.1, 4.2, 4.3, 4.4, 4.5 - 検索とフィルタリング機能の統合実装
 * 要件: 3.4 - レスポンシブデザインとモバイル対応
 */

import React, { useEffect, memo, useCallback, useMemo } from 'react';
import { FilterBar } from './FilterBar';
import { TodoList } from './TodoList';
import { TodoForm } from './TodoForm';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Modal } from '../ui/modal';
import { FloatingActionButton } from '../ui/floating-action-button';
import { MobileLayout, useBreakpoint } from '../layout/MobileLayout';
import { useTodoStore, initializeTodoStore } from '../../lib/store';
import { useFilteredTodosHook } from './useFilteredTodos';
import { CreateTodoInput } from '../../lib/types';

export const TodoAppWithFilters: React.FC = memo(() => {
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingTodo, setEditingTodo] = React.useState<string | null>(null);

  // レスポンシブブレークポイント
  const { isMobile, isTablet } = useBreakpoint();

  // ストアの基本アクション
  const { addTodo, updateTodo, deleteTodo, toggleTodo, isLoading } = useTodoStore();
  
  // フィルタリング機能付きのフック
  const {
    todos: filteredTodos,
    filters,
    categories,
    setFilters,
    clearFilters,
    stats
  } = useFilteredTodosHook();

  // ストアの初期化
  useEffect(() => {
    initializeTodoStore();
  }, []);

  // タスク作成処理 - useCallbackで最適化
  const handleCreateTodo = useCallback((input: CreateTodoInput) => {
    addTodo(input);
    setIsFormOpen(false);
  }, [addTodo]);

  // タスク編集処理 - useCallbackで最適化
  const handleEditTodo = useCallback((id: string, updates: Partial<CreateTodoInput>) => {
    updateTodo(id, updates);
    setEditingTodo(null);
  }, [updateTodo]);

  // タスク削除処理 - useCallbackで最適化
  const handleDeleteTodo = useCallback((id: string) => {
    if (window.confirm('このタスクを削除しますか？')) {
      deleteTodo(id);
    }
  }, [deleteTodo]);

  // 編集モード開始 - useCallbackで最適化
  const startEditing = useCallback((id: string) => {
    setEditingTodo(id);
  }, []);

  // 編集モード終了 - useCallbackで最適化
  const stopEditing = useCallback(() => {
    setEditingTodo(null);
  }, []);

  // 編集中のタスクを取得 - useMemoで最適化
  const editingTodoData = useMemo(() => {
    return editingTodo 
      ? useTodoStore.getState().todos.find(todo => todo.id === editingTodo)
      : null;
  }, [editingTodo]);

  if (isLoading) {
    return (
      <MobileLayout title="読み込み中...">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">読み込み中...</p>
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout 
      title="究極のTodoアプリ"
      subtitle="高度な検索・フィルタリング機能付き"
      actions={
        !isMobile ? (
          <Button
            onClick={() => setIsFormOpen(true)}
            size="md"
            className="flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            新しいタスク
          </Button>
        ) : null
      }
    >
      <div className="space-y-4">
        {/* 統計情報ダッシュボード */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <div className={`grid gap-3 ${
            isMobile 
              ? 'grid-cols-2' 
              : isTablet 
                ? 'grid-cols-3' 
                : 'grid-cols-6'
          }`}>
            <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className={`font-bold text-blue-600 dark:text-blue-400 ${isMobile ? 'text-lg' : 'text-2xl'}`}>
                {stats.total}
              </div>
              <div className={`text-blue-700 dark:text-blue-300 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                総タスク数
              </div>
            </div>
            
            <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className={`font-bold text-green-600 dark:text-green-400 ${isMobile ? 'text-lg' : 'text-2xl'}`}>
                {stats.filtered}
              </div>
              <div className={`text-green-700 dark:text-green-300 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                表示中
              </div>
            </div>
            
            <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
              <div className={`font-bold text-emerald-600 dark:text-emerald-400 ${isMobile ? 'text-lg' : 'text-2xl'}`}>
                {stats.completed}
              </div>
              <div className={`text-emerald-700 dark:text-emerald-300 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                完了済み
              </div>
            </div>
            
            <div className="text-center p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
              <div className={`font-bold text-amber-600 dark:text-amber-400 ${isMobile ? 'text-lg' : 'text-2xl'}`}>
                {stats.pending}
              </div>
              <div className={`text-amber-700 dark:text-amber-300 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                未完了
              </div>
            </div>
            
            <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className={`font-bold text-red-600 dark:text-red-400 ${isMobile ? 'text-lg' : 'text-2xl'}`}>
                {stats.overdue}
              </div>
              <div className={`text-red-700 dark:text-red-300 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                期限切れ
              </div>
            </div>
            
            <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className={`font-bold text-purple-600 dark:text-purple-400 ${isMobile ? 'text-lg' : 'text-2xl'}`}>
                {stats.completionRate}%
              </div>
              <div className={`text-purple-700 dark:text-purple-300 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                完了率
              </div>
            </div>
          </div>
        </div>

        {/* フィルターバー */}
        <FilterBar
          filters={filters}
          categories={categories}
          onFiltersChange={setFilters}
          onClearFilters={clearFilters}
        />

        {/* メインコンテンツ */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <div className={`flex items-center justify-between mb-4 ${isMobile ? 'flex-col gap-2' : ''}`}>
            <h2 className={`font-semibold text-gray-900 dark:text-gray-100 ${isMobile ? 'text-lg' : 'text-xl'}`}>
              タスクリスト
            </h2>
            
            {stats.filtered !== stats.total && (
              <Badge variant="primary" size={isMobile ? "sm" : "md"}>
                {stats.filtered} / {stats.total} 件表示
              </Badge>
            )}
          </div>

          {/* タスクリスト */}
          <TodoList
            todos={filteredTodos}
            onToggle={toggleTodo}
            onDelete={handleDeleteTodo}
            onEdit={(id, updates) => {
              updateTodo(id, updates);
            }}
            onStartEdit={startEditing}
            enableVirtualization={filteredTodos.length > (isMobile ? 10 : 20)}
            itemHeight={isMobile ? 120 : 140}
            maxHeight={isMobile ? 400 : 600}
          />

          {/* 空状態 */}
          {filteredTodos.length === 0 && stats.total > 0 && (
            <div className={`text-center ${isMobile ? 'py-8' : 'py-12'}`}>
              <div className="text-gray-400 dark:text-gray-500 mb-4">
                <svg className={`mx-auto ${isMobile ? 'h-12 w-12' : 'h-16 w-16'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <h3 className={`font-medium text-gray-900 dark:text-gray-100 mb-2 ${isMobile ? 'text-lg' : 'text-xl'}`}>
                条件に一致するタスクが見つかりません
              </h3>
              <p className={`text-gray-600 dark:text-gray-400 mb-6 ${isMobile ? 'text-sm' : ''}`}>
                フィルター条件を変更するか、クリアして再度お試しください。
              </p>
              <div className={`flex justify-center gap-3 ${isMobile ? 'flex-col' : ''}`}>
                <Button
                  onClick={clearFilters}
                  variant="secondary"
                  size={isMobile ? "md" : "md"}
                  className={isMobile ? "w-full" : ""}
                >
                  フィルターをクリア
                </Button>
                <Button
                  onClick={() => setIsFormOpen(true)}
                  variant="primary"
                  size={isMobile ? "md" : "md"}
                  className={isMobile ? "w-full" : ""}
                >
                  新しいタスクを作成
                </Button>
              </div>
            </div>
          )}

          {/* 完全に空の状態 */}
          {stats.total === 0 && (
            <div className={`text-center ${isMobile ? 'py-12' : 'py-16'}`}>
              <div className="text-gray-400 dark:text-gray-500 mb-4">
                <svg className={`mx-auto ${isMobile ? 'h-16 w-16' : 'h-20 w-20'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h6a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
              </div>
              <h3 className={`font-medium text-gray-900 dark:text-gray-100 mb-2 ${isMobile ? 'text-xl' : 'text-2xl'}`}>
                まだタスクがありません
              </h3>
              <p className={`text-gray-600 dark:text-gray-400 mb-8 ${isMobile ? 'text-sm' : ''}`}>
                最初のタスクを作成して、効率的なタスク管理を始めましょう。
              </p>
              <Button
                onClick={() => setIsFormOpen(true)}
                size={isMobile ? "md" : "lg"}
                className="flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                最初のタスクを作成
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* タスク作成モーダル */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="新しいタスクを作成"
        size={isMobile ? "full" : "lg"}
      >
        <TodoForm
          onSubmit={handleCreateTodo}
          onCancel={() => setIsFormOpen(false)}
          categories={categories}
        />
      </Modal>

      {/* タスク編集モーダル */}
      <Modal
        isOpen={!!editingTodo}
        onClose={stopEditing}
        title="タスクを編集"
        size={isMobile ? "full" : "lg"}
      >
        {editingTodoData && (
          <TodoForm
            todo={editingTodoData}
            onSubmit={(input) => handleEditTodo(editingTodo!, input)}
            onCancel={stopEditing}
            categories={categories}
          />
        )}
      </Modal>

      {/* モバイル用フローティングアクションボタン */}
      {isMobile && (
        <FloatingActionButton
          onClick={() => setIsFormOpen(true)}
          label="新しいタスクを作成"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          }
        />
      )}
    </MobileLayout>
  );
});

TodoAppWithFilters.displayName = 'TodoAppWithFilters';