/**
 * ライブラリのメインエクスポートファイル
 * 全ての型定義、バリデーション、ユーティリティ関数をエクスポート
 */

// 型定義のエクスポート
export type {
  Priority,
  Category,
  Todo,
  CreateTodoInput,
  TodoFilters,
  TodoStore,
  TodoError,
  ApiResponse
} from './types';

// バリデーションスキーマのエクスポート
export {
  PrioritySchema,
  CategorySchema,
  CreateCategorySchema,
  TodoSchema,
  CreateTodoInputSchema,
  UpdateTodoSchema,
  TodoFiltersSchema,
  DateRangeSchema,
  TodoErrorSchema,
  ApiResponseSchema,
  validateData,
  safeParseData
} from './validations';

export type {
  ValidationResult
} from './validations';

// ユーティリティ関数のエクスポート
export {
  cn,
  generateId,
  formatDate,
  formatRelativeTime,
  getDaysUntilDue,
  getDueDateStatus,
  getPriorityLabel,
  getPriorityColor,
  filterTodos,
  sortTodos,
  createDefaultCategories,
  safeTrim,
  removeEmptyValues,
  shuffleArray,
  debounce
} from './utils';

// エラーハンドリングのエクスポート
export type {
  AppError,
  ErrorCode,
  RecoveryAction
} from './error-utils';

export {
  createAppError,
  isStorageError,
  getErrorMessage,
  retryWithBackoff,
  safeAsync,
  reportError,
  getStoredErrors,
  clearStoredErrors,
  recoveryStrategies
} from './error-utils';

export {
  createStoreErrorHandler,
  storeErrorHandler,
  storeRecoveryFunctions
} from './store-error-handler';