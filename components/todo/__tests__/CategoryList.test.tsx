/**
 * CategoryList コンポーネントのテスト
 * 要件 2.3: カテゴリ一覧表示・管理機能のテスト
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CategoryList } from '../CategoryList';
import { useTodoStore } from '@/lib/store';
import { Category, Todo } from '@/lib/types';

// Zustand ストアをモック
jest.mock('@/lib/store');
const mockUseTodoStore = useTodoStore as jest.MockedFunction<typeof useTodoStore>;

// モックデータ
const mockCategories: Category[] = [
  {
    id: 'default-category',
    name: 'デフォルト',
    color: '#3B82F6'
  },
  {
    id: 'work-category',
    name: '仕事',
    color: '#10B981'
  },
  {
    id: 'personal-category',
    name: '個人',
    color: '#F59E0B'
  }
];

const mockTodos: Todo[] = [
  {
    id: 'todo-1',
    title: 'タスク1',
    completed: false,
    priority: 'medium',
    category: mockCategories[0],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'todo-2',
    title: 'タスク2',
    completed: false,
    priority: 'high',
    category: mockCategories[1],
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const mockStoreActions = {
  addCategory: jest.fn(),
  updateCategory: jest.fn(),
  deleteCategory: jest.fn()
};

describe('CategoryList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    mockUseTodoStore.mockReturnValue({
      categories: mockCategories,
      todos: mockTodos,
      ...mockStoreActions,
      // その他の必要なプロパティ
      filters: { search: '', priority: undefined, categoryId: undefined, completed: undefined },
      isLoading: false,
      addTodo: jest.fn(),
      updateTodo: jest.fn(),
      deleteTodo: jest.fn(),
      toggleTodo: jest.fn(),
      setFilters: jest.fn(),
      clearFilters: jest.fn()
    });
  });

  describe('基本表示', () => {
    it('正しくレンダリングされる', () => {
      render(<CategoryList />);

      expect(screen.getByText('カテゴリ管理')).toBeInTheDocument();
      expect(screen.getByText('タスクを整理するためのカテゴリを管理します')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '新しいカテゴリ' })).toBeInTheDocument();
    });

    it('すべてのカテゴリが表示される', () => {
      render(<CategoryList />);

      expect(screen.getByText('デフォルト')).toBeInTheDocument();
      expect(screen.getByText('仕事')).toBeInTheDocument();
      expect(screen.getByText('個人')).toBeInTheDocument();
    });

    it('デフォルトカテゴリにバッジが表示される', () => {
      render(<CategoryList />);

      // デフォルトカテゴリの行を探す
      const defaultCategoryRow = screen.getByText('デフォルト').closest('div');
      expect(defaultCategoryRow).toBeInTheDocument();
      
      // デフォルトバッジが表示されているか確認
      expect(screen.getByText('デフォルト', { selector: '.bg-gray-100' })).toBeInTheDocument();
    });

    it('各カテゴリのタスク数が表示される', () => {
      render(<CategoryList />);

      expect(screen.getByText('1個のタスク')).toBeInTheDocument(); // デフォルトカテゴリ
      expect(screen.getByText('1個のタスク')).toBeInTheDocument(); // 仕事カテゴリ
      expect(screen.getByText('0個のタスク')).toBeInTheDocument(); // 個人カテゴリ
    });
  });

  describe('カテゴリ作成', () => {
    it('新しいカテゴリボタンをクリックすると作成モーダルが開く', async () => {
      const user = userEvent.setup();
      render(<CategoryList />);

      const createButton = screen.getByRole('button', { name: '新しいカテゴリ' });
      await user.click(createButton);

      expect(screen.getByText('新しいカテゴリを作成')).toBeInTheDocument();
    });

    it('カテゴリ作成フォームから新しいカテゴリを作成できる', async () => {
      const user = userEvent.setup();
      render(<CategoryList />);

      // 作成モーダルを開く
      const createButton = screen.getByRole('button', { name: '新しいカテゴリ' });
      await user.click(createButton);

      // フォームに入力
      const nameInput = screen.getByLabelText(/カテゴリ名/);
      await user.type(nameInput, '新しいカテゴリ');

      // 作成ボタンをクリック
      const submitButton = screen.getByRole('button', { name: '作成' });
      await user.click(submitButton);

      expect(mockStoreActions.addCategory).toHaveBeenCalledWith({
        name: '新しいカテゴリ',
        color: '#3B82F6'
      });
    });
  });

  describe('カテゴリ編集', () => {
    it('編集ボタンをクリックすると編集モーダルが開く', async () => {
      const user = userEvent.setup();
      render(<CategoryList />);

      const editButtons = screen.getAllByRole('button', { name: '編集' });
      await user.click(editButtons[0]);

      expect(screen.getByText('カテゴリを編集')).toBeInTheDocument();
    });

    it('カテゴリ情報を編集できる', async () => {
      const user = userEvent.setup();
      render(<CategoryList />);

      // 編集モーダルを開く（仕事カテゴリを編集）
      const editButtons = screen.getAllByRole('button', { name: '編集' });
      await user.click(editButtons[1]); // 仕事カテゴリの編集ボタン

      // フォームの内容を変更
      const nameInput = screen.getByDisplayValue('仕事');
      await user.clear(nameInput);
      await user.type(nameInput, '更新された仕事');

      // 更新ボタンをクリック
      const updateButton = screen.getByRole('button', { name: '更新' });
      await user.click(updateButton);

      expect(mockStoreActions.updateCategory).toHaveBeenCalledWith('work-category', {
        name: '更新された仕事',
        color: '#10B981'
      });
    });
  });

  describe('カテゴリ削除', () => {
    it('デフォルトカテゴリには削除ボタンが表示されない', () => {
      render(<CategoryList />);

      // デフォルトカテゴリの行を確認
      const defaultCategoryRow = screen.getByText('デフォルト').closest('div');
      expect(defaultCategoryRow).toBeInTheDocument();
      
      // デフォルトカテゴリの行に削除ボタンがないことを確認
      const deleteButtons = screen.getAllByRole('button', { name: '削除' });
      expect(deleteButtons).toHaveLength(2); // デフォルト以外の2つのカテゴリ
    });

    it('削除ボタンをクリックすると確認モーダルが開く', async () => {
      const user = userEvent.setup();
      render(<CategoryList />);

      const deleteButtons = screen.getAllByRole('button', { name: '削除' });
      await user.click(deleteButtons[0]);

      expect(screen.getByText(/カテゴリ「仕事」を削除しますか？/)).toBeInTheDocument();
    });

    it('削除確認モーダルで削除を実行できる', async () => {
      const user = userEvent.setup();
      render(<CategoryList />);

      // 削除確認モーダルを開く
      const deleteButtons = screen.getAllByRole('button', { name: '削除' });
      await user.click(deleteButtons[0]);

      // 削除を確認
      const confirmDeleteButton = screen.getByRole('button', { name: '削除する' });
      await user.click(confirmDeleteButton);

      expect(mockStoreActions.deleteCategory).toHaveBeenCalledWith('work-category');
    });

    it('削除確認モーダルでキャンセルできる', async () => {
      const user = userEvent.setup();
      render(<CategoryList />);

      // 削除確認モーダルを開く
      const deleteButtons = screen.getAllByRole('button', { name: '削除' });
      await user.click(deleteButtons[0]);

      // キャンセル
      const cancelButton = screen.getByRole('button', { name: 'キャンセル' });
      await user.click(cancelButton);

      expect(mockStoreActions.deleteCategory).not.toHaveBeenCalled();
    });
  });

  describe('空状態', () => {
    it('カテゴリがない場合は空状態が表示される', () => {
      mockUseTodoStore.mockReturnValue({
        categories: [],
        todos: [],
        ...mockStoreActions,
        filters: { search: '', priority: undefined, categoryId: undefined, completed: undefined },
        isLoading: false,
        addTodo: jest.fn(),
        updateTodo: jest.fn(),
        deleteTodo: jest.fn(),
        toggleTodo: jest.fn(),
        setFilters: jest.fn(),
        clearFilters: jest.fn()
      });

      render(<CategoryList />);

      expect(screen.getByText('カテゴリがありません')).toBeInTheDocument();
      expect(screen.getByText('新しいカテゴリを作成してください')).toBeInTheDocument();
    });
  });

  describe('アクセシビリティ', () => {
    it('適切なARIAラベルが設定されている', () => {
      render(<CategoryList />);

      // ボタンに適切なラベルが設定されているか確認
      expect(screen.getByRole('button', { name: '新しいカテゴリ' })).toBeInTheDocument();
      expect(screen.getAllByRole('button', { name: '編集' })).toHaveLength(3);
      expect(screen.getAllByRole('button', { name: '削除' })).toHaveLength(2);
    });
  });
});