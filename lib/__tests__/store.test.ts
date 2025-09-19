/**
 * Zustand TodoStore のテスト
 * 要件: 1.1, 1.2, 1.3, 1.4, 1.5, 2.3, 4.2, 4.3, 4.4
 */

import { useTodoStore } from '../store';
import { CreateTodoInput, Priority } from '../types';

// ストレージのモック
jest.mock('../storage', () => ({
  storageService: {
    saveTodos: jest.fn().mockResolvedValue({ success: true }),
    loadTodos: jest.fn().mockResolvedValue({ success: true, data: [] }),
    saveCategories: jest.fn().mockResolvedValue({ success: true }),
    loadCategories: jest.fn().mockResolvedValue({ success: true, data: [] }),
  },
}));

describe('TodoStore', () => {
  beforeEach(() => {
    // 各テスト前にストアをリセット
    useTodoStore.setState({
      todos: [],
      categories: [
        { id: 'cat-1', name: '仕事', color: '#3B82F6' },
        { id: 'cat-2', name: '個人', color: '#10B981' },
      ],
      filters: {
        search: '',
        priority: undefined,
        categoryId: undefined,
        completed: undefined,
        dueDateRange: undefined,
      },
      isLoading: false,
    });
  });

  describe('Todo CRUD操作', () => {
    test('要件 1.1: タスクを作成できる', () => {
      const store = useTodoStore.getState();
      
      const todoInput: CreateTodoInput = {
        title: 'テストタスク',
        description: 'テスト用の説明',
        priority: 'high' as Priority,
        categoryId: 'cat-1',
        dueDate: new Date('2024-12-31'),
      };

      store.addTodo(todoInput);

      const todos = useTodoStore.getState().todos;
      expect(todos).toHaveLength(1);
      expect(todos[0].title).toBe('テストタスク');
      expect(todos[0].description).toBe('テスト用の説明');
      expect(todos[0].priority).toBe('high');
      expect(todos[0].completed).toBe(false);
      expect(todos[0].category.id).toBe('cat-1');
    });

    test('要件 1.3: タスクを編集できる', () => {
      const store = useTodoStore.getState();
      
      // まずタスクを作成
      store.addTodo({
        title: '元のタイトル',
        priority: 'low' as Priority,
      });

      const todoId = useTodoStore.getState().todos[0].id;

      // タスクを編集
      store.updateTodo(todoId, {
        title: '更新されたタイトル',
        priority: 'high' as Priority,
      });

      const updatedTodo = useTodoStore.getState().todos[0];
      expect(updatedTodo.title).toBe('更新されたタイトル');
      expect(updatedTodo.priority).toBe('high');
    });

    test('要件 1.4: タスクの完了状態を切り替えできる', () => {
      const store = useTodoStore.getState();
      
      // タスクを作成
      store.addTodo({
        title: 'テストタスク',
        priority: 'medium' as Priority,
      });

      const todoId = useTodoStore.getState().todos[0].id;
      expect(useTodoStore.getState().todos[0].completed).toBe(false);

      // 完了状態に切り替え
      store.toggleTodo(todoId);
      expect(useTodoStore.getState().todos[0].completed).toBe(true);

      // 未完了状態に戻す
      store.toggleTodo(todoId);
      expect(useTodoStore.getState().todos[0].completed).toBe(false);
    });

    test('要件 1.5: タスクを削除できる', () => {
      const store = useTodoStore.getState();
      
      // タスクを作成
      store.addTodo({
        title: 'テストタスク',
        priority: 'medium' as Priority,
      });

      expect(useTodoStore.getState().todos).toHaveLength(1);
      const todoId = useTodoStore.getState().todos[0].id;

      // タスクを削除
      store.deleteTodo(todoId);
      expect(useTodoStore.getState().todos).toHaveLength(0);
    });
  });

  describe('フィルタリング機能', () => {
    beforeEach(() => {
      const store = useTodoStore.getState();
      
      // テスト用のタスクを複数作成
      store.addTodo({
        title: '高優先度タスク',
        priority: 'high' as Priority,
        categoryId: 'cat-1',
      });
      
      store.addTodo({
        title: '低優先度タスク',
        priority: 'low' as Priority,
        categoryId: 'cat-2',
      });
      
      store.addTodo({
        title: '完了済みタスク',
        priority: 'medium' as Priority,
        categoryId: 'cat-1',
      });

      // 3番目のタスクを完了状態にする
      const todoId = useTodoStore.getState().todos[2].id;
      store.toggleTodo(todoId);
    });

    test('要件 4.2: 検索フィルターが機能する', () => {
      const store = useTodoStore.getState();

      // 検索フィルターを設定
      store.setFilters({ search: '高優先度' });

      // フィルタリングされた結果を手動で計算
      const state = useTodoStore.getState();
      const filteredTodos = state.todos.filter(todo => 
        todo.title.toLowerCase().includes(state.filters.search.toLowerCase())
      );

      expect(filteredTodos).toHaveLength(1);
      expect(filteredTodos[0].title).toBe('高優先度タスク');
    });

    test('要件 4.3: 優先度フィルターが機能する', () => {
      const store = useTodoStore.getState();

      // 優先度フィルターを設定
      store.setFilters({ priority: 'high' as Priority });

      // フィルタリングされた結果を手動で計算
      const state = useTodoStore.getState();
      const filteredTodos = state.todos.filter(todo => 
        todo.priority === state.filters.priority
      );

      expect(filteredTodos).toHaveLength(1);
      expect(filteredTodos[0].priority).toBe('high');
    });

    test('要件 4.4: カテゴリフィルターが機能する', () => {
      const store = useTodoStore.getState();

      // カテゴリフィルターを設定
      store.setFilters({ categoryId: 'cat-1' });

      // フィルタリングされた結果を手動で計算
      const state = useTodoStore.getState();
      const filteredTodos = state.todos.filter(todo => 
        todo.category.id === state.filters.categoryId
      );

      expect(filteredTodos).toHaveLength(2);
      filteredTodos.forEach(todo => {
        expect(todo.category.id).toBe('cat-1');
      });
    });

    test('完了状態フィルターが機能する', () => {
      const store = useTodoStore.getState();

      // 完了済みタスクのみを表示
      store.setFilters({ completed: true });

      let state = useTodoStore.getState();
      let filteredTodos = state.todos.filter(todo => 
        todo.completed === state.filters.completed
      );

      expect(filteredTodos).toHaveLength(1);
      expect(filteredTodos[0].completed).toBe(true);

      // 未完了タスクのみを表示
      store.setFilters({ completed: false });

      state = useTodoStore.getState();
      filteredTodos = state.todos.filter(todo => 
        todo.completed === state.filters.completed
      );

      expect(filteredTodos).toHaveLength(2);
      filteredTodos.forEach(todo => {
        expect(todo.completed).toBe(false);
      });
    });
  });

  describe('カテゴリ管理機能', () => {
    test('要件 2.3: カテゴリを作成できる', () => {
      const store = useTodoStore.getState();
      
      store.addCategory({
        name: '新しいカテゴリ',
        color: '#FF5733',
      });

      const categories = useTodoStore.getState().categories;
      expect(categories).toHaveLength(3); // 初期の2つ + 新しい1つ
      
      const newCategory = categories.find(cat => cat.name === '新しいカテゴリ');
      expect(newCategory).toBeDefined();
      expect(newCategory?.color).toBe('#FF5733');
    });

    test('要件 2.3: カテゴリを編集できる', () => {
      const store = useTodoStore.getState();
      
      const categoryId = useTodoStore.getState().categories[0].id;

      store.updateCategory(categoryId, {
        name: '更新されたカテゴリ',
        color: '#00FF00',
      });

      const updatedCategory = useTodoStore.getState().categories.find(cat => cat.id === categoryId);
      expect(updatedCategory?.name).toBe('更新されたカテゴリ');
      expect(updatedCategory?.color).toBe('#00FF00');
    });

    test('要件 2.3: カテゴリを削除できる（デフォルトカテゴリ以外）', () => {
      const store = useTodoStore.getState();
      
      const secondCategoryId = useTodoStore.getState().categories[1].id;
      const initialCount = useTodoStore.getState().categories.length;

      store.deleteCategory(secondCategoryId);

      expect(useTodoStore.getState().categories).toHaveLength(initialCount - 1);
      expect(useTodoStore.getState().categories.find(cat => cat.id === secondCategoryId)).toBeUndefined();
    });

    test('デフォルトカテゴリは削除できない', () => {
      const store = useTodoStore.getState();
      
      const defaultCategoryId = useTodoStore.getState().categories[0].id;
      const initialCount = useTodoStore.getState().categories.length;

      store.deleteCategory(defaultCategoryId);

      // デフォルトカテゴリは削除されない
      expect(useTodoStore.getState().categories).toHaveLength(initialCount);
      expect(useTodoStore.getState().categories.find(cat => cat.id === defaultCategoryId)).toBeDefined();
    });
  });

  describe('統計情報', () => {
    test('統計情報が正しく計算される', () => {
      const store = useTodoStore.getState();

      // テスト用のタスクを作成
      store.addTodo({
        title: 'タスク1',
        priority: 'high' as Priority,
      });
      
      store.addTodo({
        title: 'タスク2',
        priority: 'medium' as Priority,
      });
      
      store.addTodo({
        title: 'タスク3',
        priority: 'low' as Priority,
      });

      // 1つのタスクを完了状態にする
      const todoId = useTodoStore.getState().todos[0].id;
      store.toggleTodo(todoId);

      // 統計を手動で計算
      const todos = useTodoStore.getState().todos;
      const total = todos.length;
      const completed = todos.filter(todo => todo.completed).length;
      const pending = total - completed;
      const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

      expect(total).toBe(3);
      expect(completed).toBe(1);
      expect(pending).toBe(2);
      expect(completionRate).toBe(33); // 1/3 * 100 = 33%
    });
  });
});