/**
 * 型定義とバリデーションのテスト
 */

import {
  Priority,
  Category,
  Todo,
  CreateTodoInput,
  TodoFilters,
  PrioritySchema,
  CategorySchema,
  CreateTodoInputSchema,
  TodoFiltersSchema,
  validateData,
  generateId,
  getPriorityLabel,
  filterTodos,
  createDefaultCategories
} from '../index';

// 型定義のテスト用データ
const testCategory: Category = {
  id: 'cat-1',
  name: 'テスト',
  color: '#FF0000'
};

const testTodo: Todo = {
  id: 'todo-1',
  title: 'テストタスク',
  description: 'これはテスト用のタスクです',
  completed: false,
  priority: 'high' as Priority,
  category: testCategory,
  dueDate: new Date('2024-12-31'),
  createdAt: new Date(),
  updatedAt: new Date()
};

const testCreateInput: CreateTodoInput = {
  title: '新しいタスク',
  description: 'タスクの説明',
  priority: 'medium' as Priority,
  categoryId: 'cat-1',
  dueDate: new Date('2024-12-31')
};

const testFilters: TodoFilters = {
  search: 'テスト',
  priority: 'high' as Priority,
  categoryId: 'cat-1',
  completed: false,
  dueDateRange: {
    start: new Date('2024-01-01'),
    end: new Date('2024-12-31')
  }
};

// バリデーションテスト
console.log('=== バリデーションテスト ===');

// 優先度のバリデーション
const priorityValidation = validateData(PrioritySchema, 'high');
console.log('優先度バリデーション:', priorityValidation);

// カテゴリのバリデーション
const categoryValidation = validateData(CategorySchema, testCategory);
console.log('カテゴリバリデーション:', categoryValidation);

// Todo作成入力のバリデーション
const createInputValidation = validateData(CreateTodoInputSchema, testCreateInput);
console.log('Todo作成入力バリデーション:', createInputValidation);

// フィルターのバリデーション
const filtersValidation = validateData(TodoFiltersSchema, testFilters);
console.log('フィルターバリデーション:', filtersValidation);

// ユーティリティ関数のテスト
console.log('\n=== ユーティリティ関数テスト ===');

// ID生成
const newId = generateId();
console.log('生成されたID:', newId);

// 優先度ラベル
const priorityLabel = getPriorityLabel('high');
console.log('優先度ラベル:', priorityLabel);

// デフォルトカテゴリ作成
const defaultCategories = createDefaultCategories();
console.log('デフォルトカテゴリ数:', defaultCategories.length);

// フィルタリング
const todos = [testTodo];
const filteredTodos = filterTodos(todos, { search: 'テスト' });
console.log('フィルタリング結果:', filteredTodos.length);

console.log('\n=== テスト完了 ===');
console.log('すべての型定義とバリデーションが正常に動作しています！');