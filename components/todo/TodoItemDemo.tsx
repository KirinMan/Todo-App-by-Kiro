/**
 * TodoItem デモコンポーネント
 * TodoItem の動作確認用
 */

import React from 'react';
import { TodoItem } from './TodoItem';
import { Todo, Priority } from '../../lib/types';

// サンプルデータ
const sampleCategory = {
  id: 'cat-1',
  name: 'Work',
  color: '#3B82F6'
};

const sampleTodos: Todo[] = [
  {
    id: 'todo-1',
    title: '重要なプレゼンテーションの準備',
    description: 'クライアント向けの提案資料を作成し、リハーサルを行う',
    completed: false,
    priority: 'high' as Priority,
    category: sampleCategory,
    dueDate: new Date('2024-12-25'),
    createdAt: new Date('2024-12-01'),
    updatedAt: new Date('2024-12-01')
  },
  {
    id: 'todo-2',
    title: 'コードレビューの実施',
    description: 'チームメンバーのプルリクエストをレビューする',
    completed: false,
    priority: 'medium' as Priority,
    category: { id: 'cat-2', name: 'Development', color: '#10B981' },
    dueDate: new Date('2024-12-20'),
    createdAt: new Date('2024-12-01'),
    updatedAt: new Date('2024-12-01')
  },
  {
    id: 'todo-3',
    title: '完了済みのタスク',
    description: 'これは完了済みのタスクの例です',
    completed: true,
    priority: 'low' as Priority,
    category: { id: 'cat-3', name: 'Personal', color: '#8B5CF6' },
    dueDate: new Date('2024-12-15'),
    createdAt: new Date('2024-12-01'),
    updatedAt: new Date('2024-12-10')
  },
  {
    id: 'todo-4',
    title: '期限切れのタスク',
    description: '期限が過ぎているタスクの表示例',
    completed: false,
    priority: 'high' as Priority,
    category: sampleCategory,
    dueDate: new Date('2024-12-01'),
    createdAt: new Date('2024-11-01'),
    updatedAt: new Date('2024-11-01')
  }
];

export const TodoItemDemo: React.FC = () => {
  const handleToggle = (id: string) => {
    console.log('Toggle todo:', id);
  };

  const handleDelete = (id: string) => {
    console.log('Delete todo:', id);
  };

  const handleEdit = (id: string, updates: Partial<Todo>) => {
    console.log('Edit todo:', id, updates);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-4">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
        TodoItem コンポーネントデモ
      </h2>
      
      <div className="space-y-4">
        {sampleTodos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={() => handleToggle(todo.id)}
            onDelete={() => handleDelete(todo.id)}
            onEdit={(updates) => handleEdit(todo.id, updates)}
          />
        ))}
      </div>

      <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">機能説明:</h3>
        <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
          <li>• チェックボックスをクリックして完了状態を切り替え</li>
          <li>• タイトルをクリックまたはダブルクリックで編集モード</li>
          <li>• 編集中はEnterで保存、Escapeでキャンセル</li>
          <li>• ホバー時に編集・削除ボタンが表示</li>
          <li>• 削除時は確認ダイアログが表示</li>
          <li>• 優先度、カテゴリ、期限が視覚的に表示</li>
          <li>• 期限切れタスクは赤色でハイライト</li>
        </ul>
      </div>
    </div>
  );
};

TodoItemDemo.displayName = 'TodoItemDemo';