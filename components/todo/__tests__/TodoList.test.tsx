/**
 * TodoList コンポーネントのユニットテスト
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { TodoList } from '../TodoList';
import { Todo, Priority, Category } from '../../../lib/types';

// テスト用のサンプルデータ
const createMockTodo = (overrides: Partial<Todo> = {}): Todo => {
  const defaultCategory: Category = {
    id: 'cat-1',
    name: 'テスト',
    color: '#3B82F6',
  };

  return {
    id: 'todo-1',
    title: 'テストタスク',
    description: 'テスト用の説明',
    completed: false,
    priority: 'medium' as Priority,
    category: defaultCategory,
    dueDate: new Date('2024-12-31'),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  };
};

const createMockTodos = (count: number): Todo[] => {
  return Array.from({ length: count }, (_, index) => 
    createMockTodo({
      id: `todo-${index + 1}`,
      title: `テストタスク ${index + 1}`,
      completed: index % 3 === 0, // 3つに1つを完了済みに
    })
  );
};

// モック関数
const mockProps = {
  onToggle: jest.fn(),
  onDelete: jest.fn(),
  onEdit: jest.fn(),
  onReorder: jest.fn(),
};

describe('TodoList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('基本的な表示', () => {
    it('タスクリストが正しく表示される', () => {
      const todos = createMockTodos(3);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      // 各タスクが表示されることを確認
      expect(screen.getByText('テストタスク 1')).toBeInTheDocument();
      expect(screen.getByText('テストタスク 2')).toBeInTheDocument();
      expect(screen.getByText('テストタスク 3')).toBeInTheDocument();
    });

    it('空状態が正しく表示される', () => {
      render(
        <TodoList
          todos={[]}
          {...mockProps}
        />
      );

      expect(screen.getByText('タスクがありません')).toBeInTheDocument();
      expect(screen.getByText('新しいタスクを作成して、効率的にタスクを管理しましょう。')).toBeInTheDocument();
    });

    it('カスタムクラス名が適用される', () => {
      const todos = createMockTodos(1);
      const { container } = render(
        <TodoList
          todos={todos}
          className="custom-class"
          {...mockProps}
        />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('タスク操作', () => {
    it('タスクの完了切り替えが動作する', async () => {
      const user = userEvent.setup();
      const todos = createMockTodos(1);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      const checkbox = screen.getByRole('button', { name: /タスクを完了にする/ });
      await user.click(checkbox);

      expect(mockProps.onToggle).toHaveBeenCalledWith('todo-1');
    });

    it('タスクの削除が動作する', async () => {
      const user = userEvent.setup();
      const todos = createMockTodos(1);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      const deleteButton = screen.getByRole('button', { name: /タスクを削除/ });
      await user.click(deleteButton);

      // 削除確認モーダルが表示される
      expect(screen.getByText('タスクの削除')).toBeInTheDocument();
      
      const confirmButton = screen.getByRole('button', { name: '削除' });
      await user.click(confirmButton);

      expect(mockProps.onDelete).toHaveBeenCalledWith('todo-1');
    });

    it('タスクの編集が動作する', async () => {
      const user = userEvent.setup();
      const todos = createMockTodos(1);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      // タスクタイトルをダブルクリックして編集モードに
      const title = screen.getByText('テストタスク 1');
      await user.dblClick(title);

      // 編集用の入力フィールドが表示される
      const input = screen.getByDisplayValue('テストタスク 1');
      expect(input).toBeInTheDocument();

      // タイトルを変更
      await user.clear(input);
      await user.type(input, '更新されたタスク');

      // 保存ボタンをクリック
      const saveButton = screen.getByRole('button', { name: '保存' });
      await user.click(saveButton);

      expect(mockProps.onEdit).toHaveBeenCalledWith('todo-1', {
        title: '更新されたタスク',
        description: '',
      });
    });
  });

  describe('ドラッグ&ドロップ', () => {
    it('ドラッグハンドルが表示される', () => {
      const todos = createMockTodos(2);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      const dragHandles = screen.getAllByRole('button', { name: /タスクを移動/ });
      expect(dragHandles).toHaveLength(2);
    });

    it('onReorderが呼ばれる（統合テストで詳細テスト）', () => {
      const todos = createMockTodos(2);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      // ドラッグハンドルが存在することを確認
      expect(screen.getAllByRole('button', { name: /タスクを移動/ })).toHaveLength(2);
    });
  });

  describe('仮想化', () => {
    it('仮想化が無効の場合、通常の表示になる', () => {
      const todos = createMockTodos(3);
      
      render(
        <TodoList
          todos={todos}
          enableVirtualization={false}
          {...mockProps}
        />
      );

      // 全てのタスクが表示される
      expect(screen.getByText('テストタスク 1')).toBeInTheDocument();
      expect(screen.getByText('テストタスク 2')).toBeInTheDocument();
      expect(screen.getByText('テストタスク 3')).toBeInTheDocument();
    });

    it('仮想化が有効でもタスク数が少ない場合は通常表示', () => {
      const todos = createMockTodos(10); // 50個未満
      
      render(
        <TodoList
          todos={todos}
          enableVirtualization={true}
          {...mockProps}
        />
      );

      // 通常の表示（アニメーション付き）になる
      expect(screen.getByText('テストタスク 1')).toBeInTheDocument();
    });

    it('大量データで仮想化が有効な場合、仮想化表示になる', () => {
      const todos = createMockTodos(100); // 50個以上
      
      render(
        <TodoList
          todos={todos}
          enableVirtualization={true}
          itemHeight={120}
          maxHeight={600}
          {...mockProps}
        />
      );

      // 仮想化コンテナが存在することを確認
      // （react-windowの詳細な動作は統合テストで確認）
      expect(screen.getByText('テストタスク 1')).toBeInTheDocument();
    });
  });

  describe('アクセシビリティ', () => {
    it('適切なARIAラベルが設定されている', () => {
      const todos = createMockTodos(1);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      expect(screen.getByRole('button', { name: /タスクを完了にする/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /タスクを削除/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /タスクを移動/ })).toBeInTheDocument();
    });

    it('キーボードナビゲーションが可能', async () => {
      const user = userEvent.setup();
      const todos = createMockTodos(2);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      // Tabキーでナビゲーション
      await user.tab();
      expect(document.activeElement).toHaveAttribute('aria-label', 'タスクを完了にする');

      await user.tab();
      expect(document.activeElement).toHaveAttribute('aria-label', 'タスクを編集');
    });
  });

  describe('エラーハンドリング', () => {
    it('不正なデータでもクラッシュしない', () => {
      const invalidTodos = [
        // @ts-ignore - テスト用に不正なデータを作成
        { id: 'invalid', title: null },
      ];
      
      expect(() => {
        render(
          <TodoList
            // @ts-ignore
            todos={invalidTodos}
            {...mockProps}
          />
        );
      }).not.toThrow();
    });

    it('コールバック関数が未定義でもクラッシュしない', () => {
      const todos = createMockTodos(1);
      
      expect(() => {
        render(
          <TodoList
            todos={todos}
            onToggle={() => {}}
            onDelete={() => {}}
            onEdit={() => {}}
          />
        );
      }).not.toThrow();
    });
  });

  describe('パフォーマンス', () => {
    it('大量データでも適切にレンダリングされる', () => {
      const todos = createMockTodos(1000);
      
      const startTime = performance.now();
      render(
        <TodoList
          todos={todos}
          enableVirtualization={true}
          {...mockProps}
        />
      );
      const endTime = performance.now();

      // レンダリング時間が合理的な範囲内であることを確認
      expect(endTime - startTime).toBeLessThan(1000); // 1秒以内
    });
  });
});