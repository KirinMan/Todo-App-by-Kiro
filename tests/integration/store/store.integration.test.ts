/**
 * ストア統合テスト
 * 要件: 全般的な品質保証 - 状態管理の統合テスト
 */

import { renderHook, act } from '@testing-library/react';
import { useTodoStore } from '../../../lib/store';
import { Todo, Priority } from '../../../lib/types';

// LocalStorage のモック
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

describe('ストア統合テスト', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null);
  });

  describe('タスク管理の統合', () => {
    it('タスクの CRUD 操作が正しく動作する', () => {
      const { result } = renderHook(() => useTodoStore());

      const newTodo = {
        title: 'テストタスク',
        description: 'テスト用の説明',
        priority: 'high' as Priority,
        categoryId: 'cat1',
        dueDate: new Date('2024-12-31'),
      };

      // タスクを追加
      act(() => {
        result.current.addTodo(newTodo);
      });

      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0].title).toBe('テストタスク');

      // タスクを更新
      const todoId = result.current.todos[0].id;
      act(() => {
        result.current.updateTodo(todoId, { title: '更新されたタスク' });
      });

      expect(result.current.todos[0].title).toBe('更新されたタスク');

      // タスクの完了状態を切り替え
      act(() => {
        result.current.toggleTodo(todoId);
      });

      expect(result.current.todos[0].completed).toBe(true);

      // タスクを削除
      act(() => {
        result.current.deleteTodo(todoId);
      });

      expect(result.current.todos).toHaveLength(0);
    });

    it('カテゴリ管理が正しく動作する', () => {
      const { result } = renderHook(() => useTodoStore());

      const newCategory = {
        name: 'テストカテゴリ',
        color: '#FF0000',
      };

      // カテゴリを追加
      act(() => {
        result.current.addCategory(newCategory);
      });

      expect(result.current.categories).toHaveLength(1);
      expect(result.current.categories[0].name).toBe('テストカテゴリ');

      // カテゴリを更新
      const categoryId = result.current.categories[0].id;
      act(() => {
        result.current.updateCategory(categoryId, { name: '更新されたカテゴリ' });
      });

      expect(result.current.categories[0].name).toBe('更新されたカテゴリ');

      // カテゴリを削除
      act(() => {
        result.current.deleteCategory(categoryId);
      });

      expect(result.current.categories).toHaveLength(0);
    });
  });

  describe('フィルタリング機能の統合', () => {
    it('フィルターが正しく適用される', () => {
      const { result } = renderHook(() => useTodoStore());

      // テストデータを追加
      act(() => {
        result.current.addTodo({
          title: 'タスク1',
          description: '',
          priority: 'high' as Priority,
          categoryId: 'cat1',
        });
        result.current.addTodo({
          title: 'タスク2',
          description: '',
          priority: 'low' as Priority,
          categoryId: 'cat2',
        });
      });

      // 検索フィルターを適用
      act(() => {
        result.current.setFilters({ search: 'タスク1' });
      });

      expect(result.current.filters.search).toBe('タスク1');

      // 優先度フィルターを適用
      act(() => {
        result.current.setFilters({ priority: 'high' });
      });

      expect(result.current.filters.priority).toBe('high');
    });
  });

  describe('永続化の統合', () => {
    it('データが LocalStorage に保存される', () => {
      const { result } = renderHook(() => useTodoStore());

      act(() => {
        result.current.addTodo({
          title: 'テストタスク',
          description: '',
          priority: 'medium' as Priority,
        });
      });

      // LocalStorage への保存が呼ばれることを確認
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'todo-store',
        expect.any(String)
      );
    });

    it('LocalStorage からデータが復元される', () => {
      const savedData = {
        todos: [{
          id: '1',
          title: '保存されたタスク',
          description: '',
          completed: false,
          priority: 'medium',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }],
        categories: [],
        filters: {
          search: '',
          priority: undefined,
          categoryId: undefined,
          completed: undefined,
          dueDateRange: undefined,
        },
      };

      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(savedData));

      const { result } = renderHook(() => useTodoStore());

      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0].title).toBe('保存されたタスク');
    });
  });

  describe('エラーハンドリングの統合', () => {
    it('LocalStorage エラーが適切に処理される', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('Storage quota exceeded');
      });

      const { result } = renderHook(() => useTodoStore());

      act(() => {
        result.current.addTodo({
          title: 'テストタスク',
          description: '',
          priority: 'medium' as Priority,
        });
      });

      // エラーがログに記録されることを確認
      expect(consoleSpy).toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });

    it('不正なデータ形式が適切に処理される', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      mockLocalStorage.getItem.mockReturnValue('invalid json');

      const { result } = renderHook(() => useTodoStore());

      // デフォルト状態で初期化されることを確認
      expect(result.current.todos).toHaveLength(0);
      expect(result.current.categories).toHaveLength(0);
      
      consoleSpy.mockRestore();
    });
  });

  describe('パフォーマンステスト', () => {
    it('大量のタスクでもパフォーマンスが維持される', () => {
      const { result } = renderHook(() => useTodoStore());

      const startTime = performance.now();

      // 大量のタスクを追加
      act(() => {
        for (let i = 0; i < 1000; i++) {
          result.current.addTodo({
            title: `タスク ${i}`,
            description: `説明 ${i}`,
            priority: 'medium' as Priority,
          });
        }
      });

      const endTime = performance.now();

      expect(result.current.todos).toHaveLength(1000);
      expect(endTime - startTime).toBeLessThan(1000); // 1秒以内
    });

    it('フィルタリングが高速に動作する', () => {
      const { result } = renderHook(() => useTodoStore());

      // テストデータを準備
      act(() => {
        for (let i = 0; i < 100; i++) {
          result.current.addTodo({
            title: `タスク ${i}`,
            description: `説明 ${i}`,
            priority: i % 2 === 0 ? 'high' as Priority : 'low' as Priority,
          });
        }
      });

      const startTime = performance.now();

      // フィルターを適用
      act(() => {
        result.current.setFilters({ priority: 'high' });
      });

      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(100); // 100ms以内
    });
  });

  describe('並行性テスト', () => {
    it('複数の操作が同時に実行されても整合性が保たれる', () => {
      const { result } = renderHook(() => useTodoStore());

      // 複数の操作を同時に実行
      act(() => {
        result.current.addTodo({
          title: 'タスク1',
          description: '',
          priority: 'high' as Priority,
        });
        result.current.addTodo({
          title: 'タスク2',
          description: '',
          priority: 'medium' as Priority,
        });
        result.current.setFilters({ search: 'タスク' });
      });

      expect(result.current.todos).toHaveLength(2);
      expect(result.current.filters.search).toBe('タスク');
    });
  });
});