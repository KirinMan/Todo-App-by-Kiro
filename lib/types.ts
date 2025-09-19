/**
 * 基本的なデータモデルと型定義
 * Todo, Category, Priority等の型定義とインターフェース
 */

// 優先度の型定義
export type Priority = 'high' | 'medium' | 'low';

// カテゴリインターフェース
export interface Category {
  id: string;
  name: string;
  color: string;
}

// Todoインターフェース
export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  category: Category;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Todo作成用の入力インターフェース
export interface CreateTodoInput {
  title: string;
  description?: string;
  priority: Priority;
  categoryId?: string;
  dueDate?: Date;
}

// Todoフィルタリング用のインターフェース
export interface TodoFilters {
  search: string;
  priority?: Priority;
  categoryId?: string;
  completed?: boolean;
  dueDateRange?: {
    start?: Date;
    end?: Date;
  };
}

// Zustand状態管理用のストアインターフェース
export interface TodoStore {
  // 状態
  todos: Todo[];
  categories: Category[];
  filters: TodoFilters;
  isLoading: boolean;
  
  // アクション
  addTodo: (input: CreateTodoInput) => void;
  updateTodo: (id: string, updates: Partial<Todo>) => void;
  deleteTodo: (id: string) => void;
  toggleTodo: (id: string) => void;
  setFilters: (filters: Partial<TodoFilters>) => void;
  clearFilters: () => void;
  
  // カテゴリ管理
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
}

// エラーハンドリング用の型
export interface TodoError {
  message: string;
  code?: string;
  field?: string;
}

// API レスポンス用の型
export interface ApiResponse<T> {
  data?: T;
  error?: TodoError;
  success: boolean;
}

// テーマ関連の型定義
export type Theme = 'light' | 'dark' | 'system';

// テーマストア用のインターフェース
export interface ThemeStore {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}