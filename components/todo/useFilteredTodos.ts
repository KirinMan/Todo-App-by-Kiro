/**
 * フィルタリングされたTodosを管理するカスタムフック
 * ストアと連携してフィルタリング機能を提供
 */

import { useCallback } from 'react';
import { useTodoStore, useFilteredTodos } from '../../lib/store';
import { TodoFilters, Priority } from '../../lib/types';
import { DateRangePreset } from '../../lib/utils';

export interface UseFilteredTodosReturn {
  // データ
  todos: ReturnType<typeof useFilteredTodos>;
  filters: TodoFilters;
  categories: ReturnType<typeof useTodoStore>['categories'];
  
  // アクション
  setSearch: (search: string) => void;
  setPriority: (priority?: Priority) => void;
  setCategory: (categoryId?: string) => void;
  setCompleted: (completed?: boolean) => void;
  setDueDateRange: (preset?: DateRangePreset, dateRange?: { start?: Date; end?: Date }) => void;
  setFilters: (filters: Partial<TodoFilters>) => void;
  clearFilters: () => void;
  
  // 統計
  stats: {
    total: number;
    filtered: number;
    completed: number;
    pending: number;
    overdue: number;
    completionRate: number;
  };
}

/**
 * フィルタリングされたTodosを管理するカスタムフック
 */
export const useFilteredTodosHook = (): UseFilteredTodosReturn => {
  // ストアから必要なデータとアクションを取得
  const { filters, categories, setFilters, clearFilters } = useTodoStore();
  const allTodos = useTodoStore(state => state.todos);
  const filteredTodos = useFilteredTodos();

  // 検索クエリの設定
  const setSearch = useCallback((search: string) => {
    setFilters({ search });
  }, [setFilters]);

  // 優先度フィルターの設定
  const setPriority = useCallback((priority?: Priority) => {
    setFilters({ priority });
  }, [setFilters]);

  // カテゴリフィルターの設定
  const setCategory = useCallback((categoryId?: string) => {
    setFilters({ categoryId });
  }, [setFilters]);

  // 完了状態フィルターの設定
  const setCompleted = useCallback((completed?: boolean) => {
    setFilters({ completed });
  }, [setFilters]);

  // 期限フィルターの設定
  const setDueDateRange = useCallback((preset?: DateRangePreset, dateRange?: { start?: Date; end?: Date }) => {
    if (preset === 'no-due-date') {
      // 期限なしの場合は特別な処理
      setFilters({ dueDateRange: { start: undefined, end: undefined } });
    } else {
      setFilters({ dueDateRange });
    }
  }, [setFilters]);

  // 統計情報の計算
  const stats = {
    total: allTodos.length,
    filtered: filteredTodos.length,
    completed: filteredTodos.filter(todo => todo.completed).length,
    pending: filteredTodos.filter(todo => !todo.completed).length,
    overdue: filteredTodos.filter(todo => 
      todo.dueDate && 
      !todo.completed && 
      todo.dueDate < new Date()
    ).length,
    completionRate: filteredTodos.length > 0 
      ? Math.round((filteredTodos.filter(todo => todo.completed).length / filteredTodos.length) * 100)
      : 0,
  };

  return {
    // データ
    todos: filteredTodos,
    filters,
    categories,
    
    // アクション
    setSearch,
    setPriority,
    setCategory,
    setCompleted,
    setDueDateRange,
    setFilters,
    clearFilters,
    
    // 統計
    stats,
  };
};

export default useFilteredTodosHook;