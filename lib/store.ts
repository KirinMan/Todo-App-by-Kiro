/**
 * Zustand 状態管理ストアの実装
 * TodoStore の基本構造、CRUD操作、フィルタリング機能、カテゴリ管理機能
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { 
  Todo, 
  Category, 
  CreateTodoInput, 
  TodoFilters, 
  TodoStore
} from './types';
import { storageService } from './storage';
import { generateId, createDefaultCategories } from './utils';

// パフォーマンス最適化のためのキャッシュ
const todoCache = new Map<string, Todo>();
const categoryCache = new Map<string, Category>();

// バッチ更新のためのキュー
let updateQueue: Array<() => void> = [];
let isProcessingQueue = false;

// バッチ更新をキューに追加
const queueStorageUpdate = (updateFn: () => void) => {
  updateQueue.push(updateFn);
  
  if (!isProcessingQueue) {
    isProcessingQueue = true;
    // 次のフレームで実行（パフォーマンス向上）
    requestAnimationFrame(() => {
      // 重複する更新を除去
      const uniqueUpdates = [...new Set(updateQueue)];
      updateQueue = [];
      
      // バッチで実行
      Promise.all(uniqueUpdates.map(fn => {
        try {
          return fn();
        } catch (error) {
          console.error('Storage update failed:', error);
          return null;
        }
      })).finally(() => {
        isProcessingQueue = false;
      });
    });
  }
};

// キャッシュを更新する関数
const updateCaches = (todos: Todo[], categories: Category[]) => {
  // Todoキャッシュを更新
  todoCache.clear();
  todos.forEach(todo => todoCache.set(todo.id, todo));
  
  // Categoryキャッシュを更新
  categoryCache.clear();
  categories.forEach(category => categoryCache.set(category.id, category));
};

// デフォルトフィルター
const DEFAULT_FILTERS: TodoFilters = {
  search: '',
  priority: undefined,
  categoryId: undefined,
  completed: undefined,
  dueDateRange: undefined,
};

/**
 * Zustand TodoStore の実装
 * 要件: 1.1, 1.2, 1.3, 1.4, 1.5, 2.3, 4.2, 4.3, 4.4
 */
export const useTodoStore = create<TodoStore>()(
  devtools(
    persist(
      immer((set, get) => ({
        // 状態
        todos: [],
        categories: createDefaultCategories(),
        filters: DEFAULT_FILTERS,
        isLoading: false,

        // Todo CRUD操作
        // 要件 1.1: タスク作成機能 - パフォーマンス最適化版
        addTodo: (input: CreateTodoInput) => {
          const todoId = generateId();
          
          set((state) => {
            const now = new Date();
            
            // カテゴリをキャッシュから取得（パフォーマンス向上）
            let category = categoryCache.get(input.categoryId || '') || 
                          state.categories.find((cat: Category) => cat.id === input.categoryId);
            if (!category) {
              category = state.categories[0]; // デフォルトカテゴリを使用
            }

            const newTodo: Todo = {
              id: todoId,
              title: input.title.trim(),
              description: input.description?.trim(),
              completed: false,
              priority: input.priority,
              category,
              dueDate: input.dueDate,
              createdAt: now,
              updatedAt: now,
            };

            // キャッシュに追加
            todoCache.set(todoId, newTodo);
            state.todos.push(newTodo);
          });

          // バッチ更新でストレージに保存
          queueStorageUpdate(() => {
            const { todos } = get();
            storageService.saveTodos(todos).catch(console.error);
          });
        },

        // 要件 1.3: タスク編集機能 - パフォーマンス最適化版
        updateTodo: (id: string, updates: Partial<Todo>) => {
          set((state) => {
            // キャッシュから高速検索
            const cachedTodo = todoCache.get(id);
            const todoIndex = cachedTodo 
              ? state.todos.findIndex((todo: Todo) => todo.id === id)
              : state.todos.findIndex((todo: Todo) => todo.id === id);
            
            if (todoIndex === -1) return;

            const todo = state.todos[todoIndex];
            
            // カテゴリが変更された場合の処理（キャッシュ活用）
            if (updates.category && updates.category.id !== todo.category.id) {
              const category = categoryCache.get(updates.category.id) ||
                              state.categories.find((cat: Category) => cat.id === updates.category!.id);
              if (category) {
                updates.category = category;
              }
            }

            // 更新を適用
            const updatedTodo = {
              ...todo,
              ...updates,
              updatedAt: new Date(),
            };
            
            state.todos[todoIndex] = updatedTodo;
            // キャッシュも更新
            todoCache.set(id, updatedTodo);
          });

          // バッチ更新でストレージに保存
          queueStorageUpdate(() => {
            const { todos } = get();
            storageService.saveTodos(todos).catch(console.error);
          });
        },

        // 要件 1.5: タスク削除機能 - パフォーマンス最適化版
        deleteTodo: (id: string) => {
          set((state) => {
            state.todos = state.todos.filter((todo: Todo) => todo.id !== id);
            // キャッシュからも削除
            todoCache.delete(id);
          });

          // バッチ更新でストレージに保存
          queueStorageUpdate(() => {
            const { todos } = get();
            storageService.saveTodos(todos).catch(console.error);
          });
        },

        // 要件 1.4: タスク完了切り替え機能 - パフォーマンス最適化版
        toggleTodo: (id: string) => {
          set((state) => {
            // キャッシュから高速検索
            const cachedTodo = todoCache.get(id);
            const todo = cachedTodo || state.todos.find((todo: Todo) => todo.id === id);
            
            if (todo) {
              const updatedTodo = {
                ...todo,
                completed: !todo.completed,
                updatedAt: new Date(),
              };
              
              // 状態とキャッシュを更新
              const todoIndex = state.todos.findIndex((t: Todo) => t.id === id);
              if (todoIndex !== -1) {
                state.todos[todoIndex] = updatedTodo;
                todoCache.set(id, updatedTodo);
              }
            }
          });

          // バッチ更新でストレージに保存
          queueStorageUpdate(() => {
            const { todos } = get();
            storageService.saveTodos(todos).catch(console.error);
          });
        },

        // フィルタリング機能
        // 要件 4.2, 4.3, 4.4: 検索とフィルタリング機能
        setFilters: (newFilters: Partial<TodoFilters>) => {
          set((state) => {
            state.filters = {
              ...state.filters,
              ...newFilters,
            };
          });
        },

        // フィルターをクリアする機能
        clearFilters: () => {
          set((state) => {
            state.filters = DEFAULT_FILTERS;
          });
        },

        // カテゴリ管理機能
        // 要件 2.3: カテゴリ作成機能
        addCategory: (categoryData: Omit<Category, 'id'>) => {
          set((state) => {
            const newCategory: Category = {
              id: generateId(),
              name: categoryData.name.trim(),
              color: categoryData.color,
            };
            state.categories.push(newCategory);
          });

          // ストレージに保存
          const { categories } = get();
          storageService.saveCategories(categories).catch(console.error);
        },

        // 要件 2.3: カテゴリ編集機能
        updateCategory: (id: string, updates: Partial<Category>) => {
          set((state) => {
            const categoryIndex = state.categories.findIndex((cat: Category) => cat.id === id);
            if (categoryIndex === -1) return;

            const category = state.categories[categoryIndex];
            Object.assign(category, updates);

            // このカテゴリを使用しているTodoも更新
            state.todos.forEach((todo: Todo) => {
              if (todo.category.id === id) {
                todo.category = { ...category };
                todo.updatedAt = new Date();
              }
            });
          });

          // ストレージに保存
          const { categories, todos } = get();
          Promise.all([
            storageService.saveCategories(categories),
            storageService.saveTodos(todos)
          ]).catch(console.error);
        },

        // 要件 2.3: カテゴリ削除機能
        deleteCategory: (id: string) => {
          set((state) => {
            // デフォルトカテゴリ（最初のカテゴリ）を取得
            const defaultCategory = state.categories[0];
            if (!defaultCategory || id === defaultCategory.id) {
              // デフォルトカテゴリは削除できない
              return;
            }

            // このカテゴリを使用しているTodoをデフォルトカテゴリに移動
            state.todos.forEach((todo: Todo) => {
              if (todo.category.id === id) {
                todo.category = defaultCategory;
                todo.updatedAt = new Date();
              }
            });

            // カテゴリを削除
            state.categories = state.categories.filter((cat: Category) => cat.id !== id);
          });

          // ストレージに保存
          const { categories, todos } = get();
          Promise.all([
            storageService.saveCategories(categories),
            storageService.saveTodos(todos)
          ]).catch(console.error);
        },
      })),
      {
        name: 'ultimate-todo-store',
        partialize: (state) => ({
          todos: state.todos,
          categories: state.categories,
          filters: state.filters,
        }),
      }
    ),
    {
      name: 'TodoStore',
    }
  )
);

// ストアの初期化とデータ読み込み - パフォーマンス最適化版
export const initializeTodoStore = async () => {
  try {
    useTodoStore.setState({ isLoading: true });
    
    // ストレージからデータを並行読み込み
    const [todosResult, categoriesResult] = await Promise.all([
      storageService.loadTodos(),
      storageService.loadCategories()
    ]);

    let todos: Todo[] = [];
    let categories: Category[] = [];

    // Todosを読み込み
    if (todosResult.success && todosResult.data) {
      todos = todosResult.data;
    }

    // Categoriesを読み込み（データがない場合はデフォルトを使用）
    if (categoriesResult.success && categoriesResult.data && categoriesResult.data.length > 0) {
      categories = categoriesResult.data;
    } else {
      // デフォルトカテゴリを作成・保存
      categories = createDefaultCategories();
      await storageService.saveCategories(categories);
    }

    // キャッシュを初期化
    updateCaches(todos, categories);

    // 状態を一括更新
    useTodoStore.setState({ 
      todos, 
      categories, 
      isLoading: false 
    });

    console.log('TodoStore initialized successfully with cache');
  } catch (error) {
    console.error('Failed to initialize TodoStore:', error);
    useTodoStore.setState({ isLoading: false });
  }
};

// フィルタリングされたTodosを取得するセレクター - パフォーマンス最適化版
let filteredTodosCache: { filters: TodoFilters; result: Todo[] } | null = null;

export const useFilteredTodos = () => {
  return useTodoStore((state) => {
    const { todos, filters } = state;
    
    // キャッシュが有効かチェック
    if (filteredTodosCache && 
        JSON.stringify(filteredTodosCache.filters) === JSON.stringify(filters)) {
      return filteredTodosCache.result;
    }
    
    // フィルタリング処理（最適化版）
    const result = todos.filter(todo => {
      // 検索フィルター（大文字小文字を区別しない高速検索）
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const titleMatch = todo.title.toLowerCase().indexOf(searchLower) !== -1;
        const descriptionMatch = todo.description?.toLowerCase().indexOf(searchLower) !== -1;
        if (!titleMatch && !descriptionMatch) return false;
      }
      
      // 優先度フィルター（直接比較）
      if (filters.priority && todo.priority !== filters.priority) {
        return false;
      }
      
      // カテゴリフィルター（直接比較）
      if (filters.categoryId && todo.category.id !== filters.categoryId) {
        return false;
      }
      
      // 完了状態フィルター（直接比較）
      if (filters.completed !== undefined && todo.completed !== filters.completed) {
        return false;
      }
      
      // 期限フィルター（最適化版）
      if (filters.dueDateRange) {
        const { start, end } = filters.dueDateRange;
        
        // 期限なしフィルター
        if (start === undefined && end === undefined) {
          return !todo.dueDate;
        }
        
        if (!todo.dueDate) return false;
        
        // 日付比較（getTime()で高速化）
        const dueDateTime = todo.dueDate.getTime();
        if (start && dueDateTime < start.getTime()) return false;
        if (end && dueDateTime > end.getTime()) return false;
      }
      
      return true;
    });
    
    // 結果をキャッシュ
    filteredTodosCache = { filters: { ...filters }, result };
    
    return result;
  });
};

// 統計情報を取得するセレクター - パフォーマンス最適化版
let statsCache: { todosLength: number; result: any } | null = null;

export const useTodoStats = () => {
  return useTodoStore((state) => {
    const { todos } = state;
    
    // キャッシュが有効かチェック（todosの長さで簡易判定）
    if (statsCache && statsCache.todosLength === todos.length) {
      return statsCache.result;
    }
    
    // 統計計算（一回のループで全て計算）
    const now = new Date().getTime();
    let completed = 0;
    let overdue = 0;
    
    for (const todo of todos) {
      if (todo.completed) {
        completed++;
      } else if (todo.dueDate && todo.dueDate.getTime() < now) {
        overdue++;
      }
    }
    
    const total = todos.length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    const result = {
      total,
      completed,
      pending,
      overdue,
      completionRate,
    };
    
    // 結果をキャッシュ
    statsCache = { todosLength: total, result };
    
    return result;
  });
};
       