/**
 * TodoList デモコンポーネント
 * TodoList の機能をデモンストレーションするためのコンポーネント
 */

import React, { useState, useCallback } from 'react';
import { TodoList } from './TodoList';
import { Todo, Priority, Category } from '../../lib/types';
import { Button } from '../ui/button';

// デモ用のサンプルデータ
const createSampleTodos = (count: number = 10): Todo[] => {
  const categories: Category[] = [
    { id: '1', name: '仕事', color: '#3B82F6' },
    { id: '2', name: '個人', color: '#10B981' },
    { id: '3', name: '学習', color: '#F59E0B' },
    { id: '4', name: '健康', color: '#EF4444' },
  ];

  const priorities: Priority[] = ['high', 'medium', 'low'];
  
  const sampleTitles = [
    'プロジェクトの企画書を作成する',
    '週次ミーティングの準備',
    'TypeScriptの学習を進める',
    '健康診断の予約を取る',
    'React Hooksの復習',
    'データベース設計の見直し',
    '新しいライブラリの調査',
    'コードレビューの実施',
    'テストケースの追加',
    'ドキュメントの更新',
    'パフォーマンスの最適化',
    'セキュリティ監査の実施',
    'ユーザビリティテスト',
    'APIの設計変更',
    'デプロイメント手順の確認',
  ];

  const sampleDescriptions = [
    '詳細な要件定義と技術仕様を含む包括的な企画書を作成する必要があります。',
    'アジェンダの準備と資料の整理を行います。',
    '最新のTypeScript機能について学習し、実際のプロジェクトに適用します。',
    '年次健康診断の予約を取り、必要な書類を準備します。',
    'useEffect、useState、useCallbackなどの基本的なHooksを復習します。',
    '現在のデータベース設計を見直し、パフォーマンスの改善点を特定します。',
  ];

  return Array.from({ length: count }, (_, index) => {
    const now = new Date();
    const dueDate = new Date(now.getTime() + Math.random() * 30 * 24 * 60 * 60 * 1000); // 30日以内のランダムな日付
    
    return {
      id: `todo-${index + 1}`,
      title: sampleTitles[index % sampleTitles.length],
      description: index < sampleDescriptions.length ? sampleDescriptions[index] : undefined,
      completed: Math.random() > 0.7, // 30%の確率で完了済み
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      category: categories[Math.floor(Math.random() * categories.length)],
      dueDate: Math.random() > 0.3 ? dueDate : undefined, // 70%の確率で期限あり
      createdAt: new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000), // 7日以内に作成
      updatedAt: now,
    };
  });
};

export const TodoListDemo: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>(() => createSampleTodos(5));
  const [enableVirtualization, setEnableVirtualization] = useState(false);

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

  // タスクの順序を変更
  const handleReorder = useCallback((reorderedTodos: Todo[]) => {
    setTodos(reorderedTodos);
  }, []);

  // サンプルデータを追加
  const addSampleTodos = useCallback((count: number) => {
    const newTodos = createSampleTodos(count);
    const startId = todos.length + 1;
    const updatedTodos = newTodos.map((todo, index) => ({
      ...todo,
      id: `todo-${startId + index}`,
    }));
    setTodos(prev => [...prev, ...updatedTodos]);
  }, [todos.length]);

  // 全てのタスクをクリア
  const clearAllTodos = useCallback(() => {
    setTodos([]);
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          TodoList コンポーネントデモ
        </h2>
        
        <div className="mb-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => addSampleTodos(5)}
              variant="secondary"
              size="sm"
            >
              サンプルタスクを5個追加
            </Button>
            <Button
              onClick={() => addSampleTodos(50)}
              variant="secondary"
              size="sm"
            >
              大量データ（50個）を追加
            </Button>
            <Button
              onClick={clearAllTodos}
              variant="danger"
              size="sm"
            >
              全てクリア
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={enableVirtualization}
                onChange={(e) => setEnableVirtualization(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              仮想化を有効にする（50個以上のタスクで推奨）
            </label>
          </div>

          <div className="text-sm text-gray-600 dark:text-gray-400">
            現在のタスク数: {todos.length}個
            {todos.length > 50 && !enableVirtualization && (
              <span className="ml-2 text-amber-600 dark:text-amber-400">
                ⚠️ 大量データのため仮想化の使用を推奨します
              </span>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            機能デモ
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                ドラッグ&ドロップ
              </h4>
              <ul className="space-y-1">
                <li>• タスクの左側のハンドルをドラッグして並び替え</li>
                <li>• キーボードでも操作可能（Tab + Space + 矢印キー）</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                アニメーション
              </h4>
              <ul className="space-y-1">
                <li>• タスクの追加・削除時のスムーズなアニメーション</li>
                <li>• ホバー時の拡大効果</li>
                <li>• ドラッグ時の視覚的フィードバック</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                仮想化
              </h4>
              <ul className="space-y-1">
                <li>• 大量データの効率的な表示</li>
                <li>• スクロール性能の最適化</li>
                <li>• メモリ使用量の削減</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                空状態
              </h4>
              <ul className="space-y-1">
                <li>• タスクがない時の分かりやすい表示</li>
                <li>• ユーザーガイダンスの提供</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          タスクリスト
        </h3>
        
        <TodoList
          todos={todos}
          onToggle={handleToggle}
          onDelete={handleDelete}
          onEdit={handleEdit}
          onReorder={handleReorder}
          enableVirtualization={enableVirtualization}
          itemHeight={140}
          maxHeight={600}
        />
      </div>
    </div>
  );
};

TodoListDemo.displayName = 'TodoListDemo';