/**
 * DueDateManagementDemo コンポーネント
 * 期限管理と通知機能のデモンストレーション
 * 要件: 2.2, 2.5 - 期限管理と通知機能の実装
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { Todo, Priority, Category } from '../../lib/types';
import { TodoList, TodoSortMethod } from './TodoList';
import { DueDateNotifications } from './DueDateNotifications';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  getDueDateStats,
  dueDateFilterPresets,
  getDueDateStatus,
  getDueDateStatusLabel 
} from '../../lib/due-date-utils';
import { generateId } from '../../lib/utils';

// デモ用のサンプルデータ
const createSampleTodos = (): Todo[] => {
  const now = new Date();
  const categories: Category[] = [
    { id: '1', name: '仕事', color: '#3B82F6' },
    { id: '2', name: '個人', color: '#10B981' },
    { id: '3', name: '買い物', color: '#F59E0B' },
  ];

  return [
    {
      id: generateId(),
      title: '重要な会議の準備',
      description: 'プレゼンテーション資料の作成',
      completed: false,
      priority: 'high' as Priority,
      category: categories[0],
      dueDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2日前（期限切れ）
      createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      title: 'レポート提出',
      description: '月次売上レポートの作成と提出',
      completed: false,
      priority: 'high' as Priority,
      category: categories[0],
      dueDate: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // 1日前（期限切れ）
      createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      title: '医者の予約',
      description: '定期健康診断の予約',
      completed: false,
      priority: 'medium' as Priority,
      category: categories[1],
      dueDate: now, // 今日
      createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      title: '友人との食事',
      description: 'レストランの予約確認',
      completed: false,
      priority: 'low' as Priority,
      category: categories[1],
      dueDate: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000), // 明日
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      title: '食材の買い出し',
      description: '週末のパーティー用の食材購入',
      completed: false,
      priority: 'medium' as Priority,
      category: categories[2],
      dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // 3日後
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      title: 'プロジェクト企画書作成',
      description: '新規プロジェクトの企画書を作成',
      completed: false,
      priority: 'high' as Priority,
      category: categories[0],
      dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 1週間後
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      title: '読書',
      description: '技術書を読む',
      completed: false,
      priority: 'low' as Priority,
      category: categories[1],
      dueDate: undefined, // 期限なし
      createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      title: '完了済みタスク',
      description: 'これは完了済みのタスクです',
      completed: true,
      priority: 'medium' as Priority,
      category: categories[0],
      dueDate: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // 1日前だが完了済み
      createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
    },
  ];
};

export const DueDateManagementDemo: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>(createSampleTodos());
  const [sortMethod, setSortMethod] = useState<TodoSortMethod>('due-date-priority');
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  // フィルタリングされたTodos
  const filteredTodos = React.useMemo(() => {
    if (!selectedFilter || selectedFilter === 'all') {
      return todos;
    }

    const preset = dueDateFilterPresets[selectedFilter as keyof typeof dueDateFilterPresets];
    return preset ? todos.filter(preset.filter) : todos;
  }, [todos, selectedFilter]);

  // 統計情報
  const stats = getDueDateStats(todos);

  // タスクの完了切り替え
  const handleToggleTodo = (id: string) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id 
        ? { ...todo, completed: !todo.completed, updatedAt: new Date() }
        : todo
    ));
  };

  // タスクの削除
  const handleDeleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  // タスクの編集
  const handleEditTodo = (id: string, updates: Partial<Todo>) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id 
        ? { ...todo, ...updates, updatedAt: new Date() }
        : todo
    ));
  };

  // タスクの並び替え
  const handleReorderTodos = (reorderedTodos: Todo[]) => {
    setTodos(reorderedTodos);
  };

  // タスクへのジャンプ（通知から）
  const handleTodoClick = (todoId: string) => {
    // 実際のアプリケーションでは、該当するタスクにスクロールしたり、
    // ハイライト表示したりする処理を実装
    console.log('Jump to todo:', todoId);
    
    // デモ用: 該当するタスクを一時的にハイライト
    const element = document.querySelector(`[data-todo-id="${todoId}"]`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.classList.add('ring-2', 'ring-blue-500');
      setTimeout(() => {
        element.classList.remove('ring-2', 'ring-blue-500');
      }, 2000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* ヘッダー */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          期限管理と通知機能デモ
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          期限切れタスクの視覚的警告、期限が近いタスクのハイライト、自動ソート、通知機能
        </p>
      </div>

      {/* 統計情報 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700"
      >
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          期限統計
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {stats.total}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              総タスク数
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {stats.overdue}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              期限切れ
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {stats.dueToday}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              今日まで
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {stats.dueTomorrow}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              明日まで
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {stats.dueThisWeek}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              今週中
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
              {stats.noDueDate}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              期限なし
            </div>
          </div>
        </div>
      </motion.div>

      {/* 通知セクション */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700"
      >
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          期限通知
        </h2>
        <DueDateNotifications
          todos={todos}
          onTodoClick={handleTodoClick}
          autoShow={true}
          showStats={false}
        />
      </motion.div>

      {/* フィルターセクション */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700"
      >
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          期限フィルター
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={selectedFilter === 'all' || selectedFilter === null ? 'default' : 'ghost'}
            onClick={() => setSelectedFilter('all')}
          >
            すべて ({todos.length})
          </Button>
          {Object.entries(dueDateFilterPresets).map(([key, preset]) => {
            const count = todos.filter(preset.filter).length;
            return (
              <Button
                key={key}
                size="sm"
                variant={selectedFilter === key ? 'default' : 'ghost'}
                onClick={() => setSelectedFilter(key)}
                className={clsx(
                  key === 'overdue' && count > 0 && 'text-red-600 dark:text-red-400',
                  key === 'dueToday' && count > 0 && 'text-orange-600 dark:text-orange-400'
                )}
              >
                {preset.label} ({count})
              </Button>
            );
          })}
        </div>
      </motion.div>

      {/* タスクリスト */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            タスクリスト
          </h2>
          <Badge variant="default">
            {filteredTodos.length} / {todos.length} タスク
          </Badge>
        </div>

        <TodoList
          todos={filteredTodos}
          onToggle={handleToggleTodo}
          onDelete={handleDeleteTodo}
          onEdit={handleEditTodo}
          onReorder={handleReorderTodos}
          sortMethod={sortMethod}
          onSortMethodChange={setSortMethod}
          showSortControls={true}
          enableVirtualization={false}
        />
      </motion.div>

      {/* 機能説明 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800"
      >
        <h2 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-4">
          実装された機能
        </h2>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <h3 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
              視覚的警告表示
            </h3>
            <ul className="space-y-1 text-blue-700 dark:text-blue-300">
              <li>• 期限切れタスクの赤色ハイライト</li>
              <li>• 今日・明日期限のオレンジ色表示</li>
              <li>• アニメーション効果（点滅）</li>
              <li>• 緊急度アイコンの表示</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
              自動ソート機能
            </h3>
            <ul className="space-y-1 text-blue-700 dark:text-blue-300">
              <li>• 期限順ソート</li>
              <li>• 緊急度優先ソート</li>
              <li>• 重要度スコア計算</li>
              <li>• 手動並び替えとの切り替え</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
              通知機能
            </h3>
            <ul className="space-y-1 text-blue-700 dark:text-blue-300">
              <li>• 期限切れ・今日・明日の通知</li>
              <li>• 通知の自動更新（1分間隔）</li>
              <li>• 通知の個別・一括削除</li>
              <li>• タスクへのジャンプ機能</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
              フィルタリング
            </h3>
            <ul className="space-y-1 text-blue-700 dark:text-blue-300">
              <li>• 期限状態別フィルター</li>
              <li>• 統計情報の表示</li>
              <li>• リアルタイム更新</li>
              <li>• 期限なしタスクの管理</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

DueDateManagementDemo.displayName = 'DueDateManagementDemo';