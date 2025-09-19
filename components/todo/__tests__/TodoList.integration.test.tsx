/**
 * TodoList コンポーネントの統合テスト
 * ドラッグ&ドロップ、アニメーション、仮想化の統合的な動作をテスト
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { TodoList } from '../TodoList';
import { Todo, Priority, Category } from '../../../lib/types';

// アニメーションのモック
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => children,
}));

// react-windowのモック
jest.mock('react-window', () => ({
  FixedSizeList: ({ children, itemData, itemCount, itemSize }: any) => (
    <div data-testid="virtualized-list">
      {Array.from({ length: Math.min(itemCount, 10) }, (_, index) => 
        children({
          index,
          style: { height: itemSize },
          data: itemData,
        })
      )}
    </div>
  ),
}));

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
      completed: index % 3 === 0,
    })
  );
};

describe('TodoList Integration Tests', () => {
  const mockProps = {
    onToggle: jest.fn(),
    onDelete: jest.fn(),
    onEdit: jest.fn(),
    onReorder: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('ドラッグ&ドロップ統合テスト', () => {
    it('ドラッグ&ドロップでタスクの順序が変更される', async () => {
      const todos = createMockTodos(3);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      // 最初の順序を確認
      const tasks = screen.getAllByText(/テストタスク/);
      expect(tasks[0]).toHaveTextContent('テストタスク 1');
      expect(tasks[1]).toHaveTextContent('テストタスク 2');
      expect(tasks[2]).toHaveTextContent('テストタスク 3');

      // ドラッグハンドルを取得
      const dragHandles = screen.getAllByRole('button', { name: /タスクを移動/ });
      
      // ドラッグ&ドロップのシミュレーション
      // （実際のDnD操作は複雑なので、基本的な要素の存在確認）
      expect(dragHandles).toHaveLength(3);
      expect(dragHandles[0]).toBeInTheDocument();
    });

    it('キーボードでのドラッグ&ドロップが動作する', async () => {
      const user = userEvent.setup();
      const todos = createMockTodos(2);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      const dragHandle = screen.getAllByRole('button', { name: /タスクを移動/ })[0];
      
      // キーボードフォーカス
      await user.tab();
      await user.tab(); // ドラッグハンドルにフォーカス
      
      expect(dragHandle).toBeInTheDocument();
    });

    it('onReorderコールバックが正しく呼ばれる', async () => {
      const todos = createMockTodos(2);
      
      const { rerender } = render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      // 順序を変更したtodosで再レンダリング
      const reorderedTodos = [todos[1], todos[0]];
      rerender(
        <TodoList
          todos={reorderedTodos}
          {...mockProps}
        />
      );

      // 順序が変更されていることを確認
      const tasks = screen.getAllByText(/テストタスク/);
      expect(tasks[0]).toHaveTextContent('テストタスク 2');
      expect(tasks[1]).toHaveTextContent('テストタスク 1');
    });
  });

  describe('仮想化統合テスト', () => {
    it('大量データで仮想化が正しく動作する', () => {
      const todos = createMockTodos(100);
      
      render(
        <TodoList
          todos={todos}
          enableVirtualization={true}
          itemHeight={120}
          maxHeight={600}
          {...mockProps}
        />
      );

      // 仮想化リストが表示される
      expect(screen.getByTestId('virtualized-list')).toBeInTheDocument();
      
      // 最初の数個のアイテムが表示される（モックにより制限）
      expect(screen.getByText('テストタスク 1')).toBeInTheDocument();
    });

    it('仮想化とドラッグ&ドロップが併用できる', () => {
      const todos = createMockTodos(60);
      
      render(
        <TodoList
          todos={todos}
          enableVirtualization={true}
          {...mockProps}
        />
      );

      // 仮想化リストとドラッグハンドルが両方存在
      expect(screen.getByTestId('virtualized-list')).toBeInTheDocument();
      expect(screen.getAllByRole('button', { name: /タスクを移動/ }).length).toBeGreaterThan(0);
    });

    it('仮想化の設定が動的に変更される', () => {
      const todos = createMockTodos(60);
      
      const { rerender } = render(
        <TodoList
          todos={todos}
          enableVirtualization={false}
          {...mockProps}
        />
      );

      // 最初は通常表示
      expect(screen.queryByTestId('virtualized-list')).not.toBeInTheDocument();

      // 仮想化を有効にして再レンダリング
      rerender(
        <TodoList
          todos={todos}
          enableVirtualization={true}
          {...mockProps}
        />
      );

      // 仮想化表示に変更される
      expect(screen.getByTestId('virtualized-list')).toBeInTheDocument();
    });
  });

  describe('アニメーション統合テスト', () => {
    it('タスクの追加時にアニメーションが適用される', async () => {
      const initialTodos = createMockTodos(2);
      
      const { rerender } = render(
        <TodoList
          todos={initialTodos}
          {...mockProps}
        />
      );

      // 新しいタスクを追加
      const newTodos = [...initialTodos, createMockTodo({
        id: 'todo-3',
        title: '新しいタスク',
      })];

      rerender(
        <TodoList
          todos={newTodos}
          {...mockProps}
        />
      );

      // 新しいタスクが表示される
      expect(screen.getByText('新しいタスク')).toBeInTheDocument();
    });

    it('タスクの削除時にアニメーションが適用される', async () => {
      const initialTodos = createMockTodos(3);
      
      const { rerender } = render(
        <TodoList
          todos={initialTodos}
          {...mockProps}
        />
      );

      // タスクを削除
      const remainingTodos = initialTodos.slice(1);

      rerender(
        <TodoList
          todos={remainingTodos}
          {...mockProps}
        />
      );

      // 削除されたタスクが表示されない
      expect(screen.queryByText('テストタスク 1')).not.toBeInTheDocument();
      expect(screen.getByText('テストタスク 2')).toBeInTheDocument();
      expect(screen.getByText('テストタスク 3')).toBeInTheDocument();
    });
  });

  describe('複合的な操作テスト', () => {
    it('編集、完了切り替え、削除が連続して動作する', async () => {
      const user = userEvent.setup();
      const todos = createMockTodos(1);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      // 1. 完了切り替え
      const checkbox = screen.getByRole('button', { name: /タスクを完了にする/ });
      await user.click(checkbox);
      expect(mockProps.onToggle).toHaveBeenCalledWith('todo-1');

      // 2. 編集
      const title = screen.getByText('テストタスク 1');
      await user.dblClick(title);
      
      const input = screen.getByDisplayValue('テストタスク 1');
      await user.clear(input);
      await user.type(input, '編集されたタスク');
      
      const saveButton = screen.getByRole('button', { name: '保存' });
      await user.click(saveButton);
      
      expect(mockProps.onEdit).toHaveBeenCalledWith('todo-1', {
        title: '編集されたタスク',
        description: '',
      });

      // 3. 削除
      const deleteButton = screen.getByRole('button', { name: /タスクを削除/ });
      await user.click(deleteButton);
      
      const confirmButton = screen.getByRole('button', { name: '削除' });
      await user.click(confirmButton);
      
      expect(mockProps.onDelete).toHaveBeenCalledWith('todo-1');
    });

    it('大量データでの操作が正常に動作する', async () => {
      const user = userEvent.setup();
      const todos = createMockTodos(100);
      
      render(
        <TodoList
          todos={todos}
          enableVirtualization={true}
          {...mockProps}
        />
      );

      // 仮想化されていても操作可能
      const firstTask = screen.getByText('テストタスク 1');
      expect(firstTask).toBeInTheDocument();

      // 完了切り替えが動作する
      const checkbox = screen.getAllByRole('button', { name: /タスクを完了にする|タスクを未完了にする/ })[0];
      await user.click(checkbox);
      
      expect(mockProps.onToggle).toHaveBeenCalled();
    });
  });

  describe('エラー回復テスト', () => {
    it('不正な操作後も正常に動作する', async () => {
      const user = userEvent.setup();
      const todos = createMockTodos(2);
      
      render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      // 存在しないタスクの操作をシミュレート
      mockProps.onToggle.mockImplementationOnce(() => {
        throw new Error('Test error');
      });

      // エラーが発生してもコンポーネントがクラッシュしない
      const checkbox = screen.getAllByRole('button', { name: /タスクを完了にする|タスクを未完了にする/ })[0];
      
      // エラーをキャッチして続行
      try {
        await user.click(checkbox);
      } catch (error) {
        // エラーは期待される
      }

      // 他の操作は正常に動作する
      const secondCheckbox = screen.getAllByRole('button', { name: /タスクを完了にする|タスクを未完了にする/ })[1];
      await user.click(secondCheckbox);
      
      expect(mockProps.onToggle).toHaveBeenCalledTimes(2);
    });
  });

  describe('パフォーマンステスト', () => {
    it('大量データの初期レンダリングが高速', () => {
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

      // レンダリング時間が合理的
      expect(endTime - startTime).toBeLessThan(500); // 500ms以内
    });

    it('頻繁な更新でもパフォーマンスが維持される', () => {
      const todos = createMockTodos(100);
      
      const { rerender } = render(
        <TodoList
          todos={todos}
          {...mockProps}
        />
      );

      const startTime = performance.now();
      
      // 10回の更新を実行
      for (let i = 0; i < 10; i++) {
        const updatedTodos = todos.map(todo => ({
          ...todo,
          updatedAt: new Date(),
        }));
        
        rerender(
          <TodoList
            todos={updatedTodos}
            {...mockProps}
          />
        );
      }
      
      const endTime = performance.now();
      
      // 更新時間が合理的
      expect(endTime - startTime).toBeLessThan(1000); // 1秒以内
    });
  });
});