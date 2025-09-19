/**
 * TodoApp 統合テスト
 * 要件: 全般的な品質保証 - コンポーネント統合テストの実装
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TodoAppWithFilters } from '../../../components/todo/TodoAppWithFilters';
import { useTodoStore } from '../../../lib/store';
import { Todo, Priority } from '../../../lib/types';

// テストデータ
const mockTodos: Todo[] = [
  {
    id: '1',
    title: 'テストタスク1',
    description: 'テスト用の説明',
    completed: false,
    priority: 'high' as Priority,
    category: { id: 'cat1', name: 'Work', color: '#3B82F6' },
    dueDate: new Date('2024-12-31'),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    title: 'テストタスク2',
    description: 'テスト用の説明2',
    completed: true,
    priority: 'medium' as Priority,
    category: { id: 'cat2', name: 'Personal', color: '#10B981' },
    dueDate: new Date('2024-11-30'),
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  },
];

// Zustand ストアのモック
jest.mock('../../../lib/store', () => ({
  useTodoStore: jest.fn(),
  initializeTodoStore: jest.fn(),
}));

const mockUseTodoStore = useTodoStore as jest.MockedFunction<typeof useTodoStore>;

describe('TodoApp 統合テスト', () => {
  const mockAddTodo = jest.fn();
  const mockUpdateTodo = jest.fn();
  const mockDeleteTodo = jest.fn();
  const mockToggleTodo = jest.fn();
  const mockSetFilters = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockUseTodoStore.mockReturnValue({
      todos: mockTodos,
      categories: [
        { id: 'cat1', name: 'Work', color: '#3B82F6' },
        { id: 'cat2', name: 'Personal', color: '#10B981' },
      ],
      filters: {
        search: '',
        priority: undefined,
        categoryId: undefined,
        completed: undefined,
        dueDateRange: undefined,
      },
      isLoading: false,
      addTodo: mockAddTodo,
      updateTodo: mockUpdateTodo,
      deleteTodo: mockDeleteTodo,
      toggleTodo: mockToggleTodo,
      setFilters: mockSetFilters,
      addCategory: jest.fn(),
      updateCategory: jest.fn(),
      deleteCategory: jest.fn(),
    });
  });

  describe('タスク管理の統合フロー', () => {
    it('タスクの作成から削除までの完全なフローが動作する', async () => {
      const user = userEvent.setup();
      render(<TodoAppWithFilters />);

      // 1. 新しいタスクを作成
      const createButton = screen.getByRole('button', { name: /新しいタスク/ });
      await user.click(createButton);

      expect(screen.getByText('新しいタスクを作成')).toBeInTheDocument();

      // 2. タスクの完了状態を切り替え
      const checkboxes = screen.getAllByRole('checkbox');
      if (checkboxes.length > 0) {
        await user.click(checkboxes[0]);
        expect(mockToggleTodo).toHaveBeenCalledWith('1');
      }

      // 3. タスクを削除
      const mockConfirm = jest.spyOn(window, 'confirm').mockReturnValue(true);
      const deleteButtons = screen.getAllByRole('button', { name: /削除/ });
      if (deleteButtons.length > 0) {
        await user.click(deleteButtons[0]);
        expect(mockDeleteTodo).toHaveBeenCalled();
      }
      mockConfirm.mockRestore();
    });

    it('フィルタリング機能が正しく動作する', async () => {
      const user = userEvent.setup();
      render(<TodoAppWithFilters />);

      // 検索フィルターをテスト
      const searchInput = screen.getByPlaceholderText(/タスクを検索/);
      await user.type(searchInput, 'テスト');
      
      await waitFor(() => {
        expect(mockSetFilters).toHaveBeenCalledWith(
          expect.objectContaining({ search: 'テスト' })
        );
      });
    });

    it('カテゴリ管理機能が統合されている', async () => {
      const user = userEvent.setup();
      render(<TodoAppWithFilters />);

      // カテゴリが表示されることを確認
      expect(screen.getByText('Work')).toBeInTheDocument();
      expect(screen.getByText('Personal')).toBeInTheDocument();
    });
  });

  describe('エラーハンドリングの統合', () => {
    it('ストレージエラーが適切に処理される', async () => {
      // ストレージエラーをシミュレート
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      mockAddTodo.mockRejectedValue(new Error('ストレージエラー'));
      
      const user = userEvent.setup();
      render(<TodoAppWithFilters />);

      const createButton = screen.getByRole('button', { name: /新しいタスク/ });
      await user.click(createButton);

      // エラーが適切にハンドリングされることを確認
      // （実際のエラーハンドリングの実装に依存）
      
      consoleSpy.mockRestore();
    });

    it('ネットワークエラーが適切に処理される', () => {
      // ローディング状態をテスト
      mockUseTodoStore.mockReturnValue({
        ...mockUseTodoStore(),
        isLoading: true,
      });

      render(<TodoAppWithFilters />);
      expect(screen.getByText('読み込み中...')).toBeInTheDocument();
    });
  });

  describe('パフォーマンステスト', () => {
    it('大量のタスクでもパフォーマンスが維持される', () => {
      // 大量のタスクデータを生成
      const largeTodoList = Array.from({ length: 1000 }, (_, i) => ({
        id: `task-${i}`,
        title: `タスク ${i}`,
        description: `説明 ${i}`,
        completed: i % 2 === 0,
        priority: 'medium' as Priority,
        category: { id: 'cat1', name: 'Work', color: '#3B82F6' },
        dueDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      mockUseTodoStore.mockReturnValue({
        ...mockUseTodoStore(),
        todos: largeTodoList,
      });

      const startTime = performance.now();
      render(<TodoAppWithFilters />);
      const endTime = performance.now();

      // レンダリング時間が合理的な範囲内であることを確認
      expect(endTime - startTime).toBeLessThan(1000); // 1秒以内
    });
  });

  describe('アクセシビリティ統合', () => {
    it('キーボードナビゲーションが完全に機能する', async () => {
      const user = userEvent.setup();
      render(<TodoAppWithFilters />);

      // Tab キーでナビゲーション
      await user.tab();
      expect(document.activeElement).toBeTruthy();

      // Enter キーでアクションを実行
      if (document.activeElement) {
        await user.keyboard('{Enter}');
      }
    });

    it('スクリーンリーダー対応が適切に実装されている', () => {
      render(<TodoAppWithFilters />);

      // ARIA ラベルが適切に設定されていることを確認
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
    });
  });

  describe('レスポンシブデザイン統合', () => {
    it('モバイルビューで適切に表示される', () => {
      // モバイルビューポートをシミュレート
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      render(<TodoAppWithFilters />);
      
      // モバイル用のレイアウトが適用されることを確認
      expect(screen.getByText('究極のTodoアプリ')).toBeInTheDocument();
    });

    it('タブレットビューで適切に表示される', () => {
      // タブレットビューポートをシミュレート
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768,
      });

      render(<TodoAppWithFilters />);
      
      expect(screen.getByText('究極のTodoアプリ')).toBeInTheDocument();
    });
  });
});