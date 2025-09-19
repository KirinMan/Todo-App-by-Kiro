/**
 * フィルター機能デモコンポーネント
 * 検索とフィルタリング機能をデモンストレーション
 */

import React, { useState, useCallback, useMemo } from 'react';
import { FilterBar } from './FilterBar';
import { TodoList } from './TodoList';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Todo, Priority, Category, TodoFilters } from '../../lib/types';
import { filterTodos, sortTodos } from '../../lib/utils';

// デモ用のサンプルデータ
const createSampleCategories = (): Category[] => [
  { id: '1', name: '仕事', color: '#3B82F6' },
  { id: '2', name: '個人', color: '#10B981' },
  { id: '3', name: '学習', color: '#F59E0B' },
  { id: '4', name: '健康', color: '#EF4444' },
  { id: '5', name: '買い物', color: '#8B5CF6' },
];

const createSampleTodos = (): Todo[] => {
  const categories = createSampleCategories();
  const priorities: Priority[] = ['high', 'medium', 'low'];
  
  const sampleData = [
    { title: 'プロジェクトの企画書を作成', description: '詳細な要件定義と技術仕様を含む包括的な企画書', priority: 'high', categoryIndex: 0, daysOffset: -2 },
    { title: '週次ミーティングの準備', description: 'アジェンダの準備と資料の整理', priority: 'medium', categoryIndex: 0, daysOffset: 0 },
    { title: 'TypeScriptの学習を進める', description: '最新のTypeScript機能について学習', priority: 'medium', categoryIndex: 2, daysOffset: 3 },
    { title: '健康診断の予約を取る', description: '年次健康診断の予約と必要書類の準備', priority: 'low', categoryIndex: 3, daysOffset: 7 },
    { title: 'React Hooksの復習', description: 'useEffect、useState、useCallbackなどの基本的なHooks', priority: 'medium', categoryIndex: 2, daysOffset: null },
    { title: 'データベース設計の見直し', description: 'パフォーマンスの改善点を特定', priority: 'high', categoryIndex: 0, daysOffset: -1 },
    { title: '新しいライブラリの調査', description: 'プロジェクトに適用可能な新技術の調査', priority: 'low', categoryIndex: 2, daysOffset: 14 },
    { title: '食材の買い出し', description: '今週分の食材をまとめて購入', priority: 'medium', categoryIndex: 4, daysOffset: 1 },
    { title: 'ジムでのトレーニング', description: '週3回のトレーニングスケジュール', priority: 'medium', categoryIndex: 3, daysOffset: 2 },
    { title: 'コードレビューの実施', description: 'チームメンバーのプルリクエストをレビュー', priority: 'high', categoryIndex: 0, daysOffset: 0 },
    { title: '読書時間の確保', description: '技術書を1日30分読む習慣', priority: 'low', categoryIndex: 1, daysOffset: null },
    { title: 'パフォーマンス最適化', description: 'アプリケーションの速度改善', priority: 'high', categoryIndex: 0, daysOffset: 5 },
  ];

  return sampleData.map((item, index) => {
    const now = new Date();
    let dueDate: Date | undefined;
    
    if (item.daysOffset !== null) {
      dueDate = new Date(now.getTime() + item.daysOffset * 24 * 60 * 60 * 1000);
    }

    return {
      id: `todo-${index + 1}`,
      title: item.title,
      description: item.description,
      completed: Math.random() > 0.7, // 30%の確率で完了済み
      priority: item.priority as Priority,
      category: categories[item.categoryIndex],
      dueDate,
      createdAt: new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      updatedAt: now,
    };
  });
};

export const FilterDemo: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>(() => createSampleTodos());
  const [filters, setFilters] = useState<TodoFilters>({
    search: '',
    priority: undefined,
    categoryId: undefined,
    completed: undefined,
    dueDateRange: undefined,
  });

  const categories = useMemo(() => createSampleCategories(), []);

  // フィルター変更処理
  const handleFiltersChange = useCallback((newFilters: Partial<TodoFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // フィルタークリア処理
  const handleClearFilters = useCallback(() => {
    setFilters({
      search: '',
      priority: undefined,
      categoryId: undefined,
      completed: undefined,
      dueDateRange: undefined,
    });
  }, []);

  // フィルタリングされたTodos
  const filteredTodos = useMemo(() => {
    return filterTodos(todos, filters);
  }, [todos, filters]);

  // ソートされたTodos
  const sortedTodos = useMemo(() => {
    return sortTodos(filteredTodos, 'priority');
  }, [filteredTodos]);

  // タスクの完了状態を切り替え
  const handleToggle = useCallback((id: string) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id 
        ? { ...todo, completed: !todo.completed, updatedAt: new Date() }
        : todo
    ));
  }, []);

  // タスクを削除
  const handleDelete = useCallback((id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }, []);

  // タスクを編集
  const handleEdit = useCallback((id: string, updates: Partial<Todo>) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id 
        ? { ...todo, ...updates, updatedAt: new Date() }
        : todo
    ));
  }, []);

  // サンプルデータをリセット
  const resetSampleData = useCallback(() => {
    setTodos(createSampleTodos());
    handleClearFilters();
  }, [handleClearFilters]);

  // 統計情報
  const stats = useMemo(() => {
    const total = todos.length;
    const filtered = filteredTodos.length;
    const completed = filteredTodos.filter(todo => todo.completed).length;
    const pending = filtered - completed;
    const overdue = filteredTodos.filter(todo => 
      todo.dueDate && 
      !todo.completed && 
      todo.dueDate < new Date()
    ).length;

    return { total, filtered, completed, pending, overdue };
  }, [todos, filteredTodos]);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* ヘッダー */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            検索・フィルター機能デモ
          </h2>
          <Button
            onClick={resetSampleData}
            variant="secondary"
            size="sm"
          >
            サンプルデータをリセット
          </Button>
        </div>

        {/* 統計情報 */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.total}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">総タスク数</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.filtered}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">表示中</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.completed}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">完了済み</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.pending}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">未完了</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.overdue}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">期限切れ</div>
          </div>
        </div>
      </div>

      {/* フィルターバー */}
      <FilterBar
        filters={filters}
        categories={categories}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* タスクリスト */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            タスクリスト
          </h3>
          
          {stats.filtered !== stats.total && (
            <Badge variant="primary" size="sm">
              {stats.filtered} / {stats.total} 件表示
            </Badge>
          )}
        </div>

        <TodoList
          todos={sortedTodos}
          onToggle={handleToggle}
          onDelete={handleDelete}
          onEdit={handleEdit}
          enableVirtualization={sortedTodos.length > 20}
          itemHeight={140}
          maxHeight={600}
        />

        {filteredTodos.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 dark:text-gray-500 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              条件に一致するタスクが見つかりません
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              フィルター条件を変更するか、クリアしてください。
            </p>
            <Button
              onClick={handleClearFilters}
              variant="secondary"
              size="sm"
            >
              フィルターをクリア
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

FilterDemo.displayName = 'FilterDemo';