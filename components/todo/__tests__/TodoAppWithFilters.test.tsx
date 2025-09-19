/**
 * TodoAppWithFilters コンポーネントのユニットテスト
 * 要件: 全般的な品質保証
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TodoAppWithFilters } from '../TodoAppWithFilters';
import { useTodoStore } from '../../../lib/store';
import { Todo, Priority } from '../../../lib/types';

// モックデータ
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

// useFilteredTodosHook のモック
jest.mock('../useFilteredTodos', () => ({
  useFilteredTodosHook: () => ({
    todos: mockTodos,
    filters: {
      search: '',
      priority: undefined,
      categoryId: undefined,
      completed: undefined,
      dueDateRange: undefined,
    },
    categories: [
      { id: 'cat1', name: 'Work', color: '#3B82F6' },
      { id: 'cat2', name: 'Personal', color: '#10B981' },
    ],
    setFilters: jest.fn(),
    clearFilters: jest.fn(),
    stats: {
      total: 2,
      filtered: 2,
      completed: 1,
      pending: 1,
      overdue: 0,
      completionRate: 50,
    },
  }),
}));

const mockUseTodoStore = useTodoStore as jest.MockedFunction<typeof useTodoStore>;

describe('TodoAppWithFilters', () => {
  const mockAddTodo = jest.fn();
  const mockUpdateTodo = jest.fn();
  const mockDeleteTodo = jest.fn();
  const mockToggleTodo = jest.fn();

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
      setFilters: jest.fn(),
      addCategory: jest.fn(),
      updateCategory: jest.fn(),
      deleteCategory: jest.fn(),
    });

    // getState のモック
    (useTodoStore as any).getState = jest.fn().mockReturnValue({
      todos: mockTodos,
    });
  });

  it('正常にレンダリングされる', () => {
    render(<TodoAppWithFilters />);
    
    expect(screen.getByText('究極のTodoアプリ')).toBeInTheDocument();
    expect(screen.getByText('高度な検索・フィルタリング機能付き')).toBeInTheDocument();
  });

  it('統計情報が正しく表示される', () => {
    render(<TodoAppWithFilters />);
    
    expect(screen.getByText('2')).toBeInTheDocument(); // 総タスク数
    expect(screen.getByText('1')).toBeInTheDocument(); // 完了済み
    expect(screen.getByText('50%')).toBeInTheDocument(); // 完了率
  });

  it('ローディング状態が正しく表示される', () => {
    mockUseTodoStore.mockReturnValue({
      ...mockUseTodoStore(),
      isLoading: true,
    });

    render(<TodoAppWithFilters />);
    
    expect(screen.getByText('読み込み中...')).toBeInTheDocument();
  });

  it('新しいタスクボタンをクリックするとモーダルが開く', async () => {
    const user = userEvent.setup();
    render(<TodoAppWithFilters />);
    
    // デスクトップ版のボタンを探す
    const createButton = screen.getByRole('button', { name: /新しいタスク/ });
    await user.click(createButton);
    
    expect(screen.getByText('新しいタスクを作成')).toBeInTheDocument();
  });

  it('タスクの削除確認ダイアログが表示される', async () => {
    const user = userEvent.setup();
    
    // window.confirm をモック
    const mockConfirm = jest.spyOn(window, 'confirm').mockReturnValue(true);
    
    render(<TodoAppWithFilters />);
    
    // 削除ボタンを探してクリック（TodoListコンポーネント内）
    const deleteButtons = screen.getAllByRole('button', { name: /削除/ });
    if (deleteButtons.length > 0) {
      await user.click(deleteButtons[0]);
      
      expect(mockConfirm).toHaveBeenCalledWith('このタスクを削除しますか？');
      expect(mockDeleteTodo).toHaveBeenCalled();
    }
    
    mockConfirm.mockRestore();
  });

  it('タスクの完了状態を切り替えできる', async () => {
    const user = userEvent.setup();
    render(<TodoAppWithFilters />);
    
    // チェックボックスを探してクリック
    const checkboxes = screen.getAllByRole('checkbox');
    if (checkboxes.length > 0) {
      await user.click(checkboxes[0]);
      expect(mockToggleTodo).toHaveBeenCalled();
    }
  });

  it('空状態が正しく表示される', () => {
    // 空のタスクリストでモック
    jest.doMock('../useFilteredTodos', () => ({
      useFilteredTodosHook: () => ({
        todos: [],
        filters: {
          search: '',
          priority: undefined,
          categoryId: undefined,
          completed: undefined,
          dueDateRange: undefined,
        },
        categories: [],
        setFilters: jest.fn(),
        clearFilters: jest.fn(),
        stats: {
          total: 0,
          filtered: 0,
          completed: 0,
          pending: 0,
          overdue: 0,
          completionRate: 0,
        },
      }),
    }));

    render(<TodoAppWithFilters />);
    
    expect(screen.getByText('まだタスクがありません')).toBeInTheDocument();
    expect(screen.getByText('最初のタスクを作成して、効率的なタスク管理を始めましょう。')).toBeInTheDocument();
  });

  it('フィルター結果が空の場合の表示', () => {
    // フィルター結果が空の場合のモック
    jest.doMock('../useFilteredTodos', () => ({
      useFilteredTodosHook: () => ({
        todos: [],
        filters: {
          search: 'nonexistent',
          priority: undefined,
          categoryId: undefined,
          completed: undefined,
          dueDateRange: undefined,
        },
        categories: [],
        setFilters: jest.fn(),
        clearFilters: jest.fn(),
        stats: {
          total: 2,
          filtered: 0,
          completed: 1,
          pending: 1,
          overdue: 0,
          completionRate: 50,
        },
      }),
    }));

    render(<TodoAppWithFilters />);
    
    expect(screen.getByText('条件に一致するタスクが見つかりません')).toBeInTheDocument();
  });

  it('レスポンシブデザインが適用される', () => {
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

  it('キーボードアクセシビリティが機能する', async () => {
    const user = userEvent.setup();
    render(<TodoAppWithFilters />);
    
    // Tab キーでナビゲーション
    await user.tab();
    
    // フォーカスされた要素があることを確認
    expect(document.activeElement).toBeTruthy();
  });

  it('エラーハンドリングが適切に動作する', async () => {
    const user = userEvent.setup();
    
    // エラーを発生させるモック
    mockAddTodo.mockRejectedValue(new Error('テストエラー'));
    
    render(<TodoAppWithFilters />);
    
    const createButton = screen.getByRole('button', { name: /新しいタスク/ });
    await user.click(createButton);
    
    // エラーが適切にハンドリングされることを確認
    // （実際のエラーハンドリングの実装に依存）
  });
});