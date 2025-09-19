/**
 * ローカルストレージ機能の実装
 * LocalStorage と IndexedDB のラッパー関数
 * データの保存、読み込み、削除、エクスポート/インポート機能
 */

import { Todo, Category, TodoError } from './types';
import { validateData, TodoSchema, CategorySchema } from './validations';

// ストレージキー定数
const STORAGE_KEYS = {
  TODOS: 'ultimate-todo-app-todos',
  CATEGORIES: 'ultimate-todo-app-categories',
  SETTINGS: 'ultimate-todo-app-settings',
  BACKUP: 'ultimate-todo-app-backup'
} as const;

// IndexedDB設定
const DB_NAME = 'UltimateTodoApp';
const DB_VERSION = 1;
const STORES = {
  TODOS: 'todos',
  CATEGORIES: 'categories',
  SETTINGS: 'settings'
} as const;

// ストレージエラークラス
export class StorageError extends Error {
  constructor(
    message: string,
    public code: string,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'StorageError';
  }
}

// ストレージ結果の型
export interface StorageResult<T> {
  success: boolean;
  data?: T;
  error?: TodoError;
}

// エクスポート/インポート用のデータ型
export interface ExportData {
  todos: Todo[];
  categories: Category[];
  exportedAt: string;
  version: string;
}

/**
 * LocalStorage ラッパークラス
 */
export class LocalStorageManager {
  private isAvailable(): boolean {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  private handleError(error: unknown, operation: string): StorageError {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new StorageError(
      `LocalStorage ${operation} failed: ${message}`,
      'LOCALSTORAGE_ERROR',
      error instanceof Error ? error : undefined
    );
  }

  async save<T>(key: string, data: T): Promise<StorageResult<T>> {
    try {
      if (!this.isAvailable()) {
        throw new StorageError('LocalStorage is not available', 'STORAGE_UNAVAILABLE');
      }

      const serialized = JSON.stringify(data);
      localStorage.setItem(key, serialized);
      
      return { success: true, data };
    } catch (error) {
      const storageError = this.handleError(error, 'save');
      return {
        success: false,
        error: {
          message: storageError.message,
          code: storageError.code
        }
      };
    }
  }

  async load<T>(key: string): Promise<StorageResult<T>> {
    try {
      if (!this.isAvailable()) {
        throw new StorageError('LocalStorage is not available', 'STORAGE_UNAVAILABLE');
      }

      const serialized = localStorage.getItem(key);
      if (serialized === null) {
        return { success: true, data: undefined };
      }

      const data = JSON.parse(serialized) as T;
      return { success: true, data };
    } catch (error) {
      const storageError = this.handleError(error, 'load');
      return {
        success: false,
        error: {
          message: storageError.message,
          code: storageError.code
        }
      };
    }
  }

  async remove(key: string): Promise<StorageResult<void>> {
    try {
      if (!this.isAvailable()) {
        throw new StorageError('LocalStorage is not available', 'STORAGE_UNAVAILABLE');
      }

      localStorage.removeItem(key);
      return { success: true };
    } catch (error) {
      const storageError = this.handleError(error, 'remove');
      return {
        success: false,
        error: {
          message: storageError.message,
          code: storageError.code
        }
      };
    }
  }

  async clear(): Promise<StorageResult<void>> {
    try {
      if (!this.isAvailable()) {
        throw new StorageError('LocalStorage is not available', 'STORAGE_UNAVAILABLE');
      }

      // アプリ関連のキーのみを削除
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      
      return { success: true };
    } catch (error) {
      const storageError = this.handleError(error, 'clear');
      return {
        success: false,
        error: {
          message: storageError.message,
          code: storageError.code
        }
      };
    }
  }
}

/**
 * IndexedDB ラッパークラス
 */
export class IndexedDBManager {
  private db: IDBDatabase | null = null;

  private async openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        reject(new StorageError('Failed to open IndexedDB', 'INDEXEDDB_OPEN_ERROR'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(request.result);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Todosストア
        if (!db.objectStoreNames.contains(STORES.TODOS)) {
          const todoStore = db.createObjectStore(STORES.TODOS, { keyPath: 'id' });
          todoStore.createIndex('completed', 'completed', { unique: false });
          todoStore.createIndex('priority', 'priority', { unique: false });
          todoStore.createIndex('dueDate', 'dueDate', { unique: false });
        }

        // Categoriesストア
        if (!db.objectStoreNames.contains(STORES.CATEGORIES)) {
          db.createObjectStore(STORES.CATEGORIES, { keyPath: 'id' });
        }

        // Settingsストア
        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
          db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
        }
      };
    });
  }

  private async getDB(): Promise<IDBDatabase> {
    if (!this.db) {
      this.db = await this.openDB();
    }
    return this.db;
  }

  private handleError(error: unknown, operation: string): StorageError {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new StorageError(
      `IndexedDB ${operation} failed: ${message}`,
      'INDEXEDDB_ERROR',
      error instanceof Error ? error : undefined
    );
  }

  async save<T>(storeName: string, data: T): Promise<StorageResult<T>> {
    try {
      const db = await this.getDB();
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      
      await new Promise<void>((resolve, reject) => {
        const request = store.put(data);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });

      return { success: true, data };
    } catch (error) {
      const storageError = this.handleError(error, 'save');
      return {
        success: false,
        error: {
          message: storageError.message,
          code: storageError.code
        }
      };
    }
  }

  async load<T>(storeName: string, key: string): Promise<StorageResult<T>> {
    try {
      const db = await this.getDB();
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      
      const data = await new Promise<T>((resolve, reject) => {
        const request = store.get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });

      return { success: true, data };
    } catch (error) {
      const storageError = this.handleError(error, 'load');
      return {
        success: false,
        error: {
          message: storageError.message,
          code: storageError.code
        }
      };
    }
  }

  async loadAll<T>(storeName: string): Promise<StorageResult<T[]>> {
    try {
      const db = await this.getDB();
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      
      const data = await new Promise<T[]>((resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });

      return { success: true, data };
    } catch (error) {
      const storageError = this.handleError(error, 'loadAll');
      return {
        success: false,
        error: {
          message: storageError.message,
          code: storageError.code
        }
      };
    }
  }

  async remove(storeName: string, key: string): Promise<StorageResult<void>> {
    try {
      const db = await this.getDB();
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      
      await new Promise<void>((resolve, reject) => {
        const request = store.delete(key);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });

      return { success: true };
    } catch (error) {
      const storageError = this.handleError(error, 'remove');
      return {
        success: false,
        error: {
          message: storageError.message,
          code: storageError.code
        }
      };
    }
  }

  async clear(storeName: string): Promise<StorageResult<void>> {
    try {
      const db = await this.getDB();
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      
      await new Promise<void>((resolve, reject) => {
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });

      return { success: true };
    } catch (error) {
      const storageError = this.handleError(error, 'clear');
      return {
        success: false,
        error: {
          message: storageError.message,
          code: storageError.code
        }
      };
    }
  }
}

/**
 * 統合ストレージサービス
 * LocalStorageとIndexedDBを組み合わせた高レベルAPI
 */
export class StorageService {
  private localStorage: LocalStorageManager;
  private indexedDB: IndexedDBManager;

  constructor() {
    this.localStorage = new LocalStorageManager();
    this.indexedDB = new IndexedDBManager();
  }

  // Todos関連の操作
  async saveTodos(todos: Todo[]): Promise<StorageResult<Todo[]>> {
    try {
      // データバリデーション
      const validatedTodos: Todo[] = [];
      for (const todo of todos) {
        const validation = validateData(TodoSchema, todo);
        if (!validation.success) {
          throw new StorageError(
            `Invalid todo data: ${validation.errors?.join(', ')}`,
            'VALIDATION_ERROR'
          );
        }
        validatedTodos.push(validation.data!);
      }

      // LocalStorageに保存（フォールバック用）
      const localResult = await this.localStorage.save(STORAGE_KEYS.TODOS, validatedTodos);
      
      // IndexedDBに保存（メイン）
      const indexedResults = await Promise.all(
        validatedTodos.map(todo => this.indexedDB.save(STORES.TODOS, todo))
      );

      // IndexedDBの保存に失敗した場合はLocalStorageの結果を返す
      const hasIndexedDBError = indexedResults.some(result => !result.success);
      if (hasIndexedDBError && localResult.success) {
        console.warn('IndexedDB save failed, using LocalStorage as fallback');
        return localResult;
      }

      return { success: true, data: validatedTodos };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof StorageError ? error.message : 'Failed to save todos',
          code: error instanceof StorageError ? error.code : 'SAVE_ERROR'
        }
      };
    }
  }

  async loadTodos(): Promise<StorageResult<Todo[]>> {
    try {
      // まずIndexedDBから読み込みを試行
      const indexedResult = await this.indexedDB.loadAll<Todo>(STORES.TODOS);
      
      if (indexedResult.success && indexedResult.data && indexedResult.data.length > 0) {
        // データバリデーション
        const validatedTodos: Todo[] = [];
        for (const todo of indexedResult.data) {
          const validation = validateData(TodoSchema, todo);
          if (validation.success) {
            validatedTodos.push(validation.data!);
          }
        }
        return { success: true, data: validatedTodos };
      }

      // IndexedDBにデータがない場合はLocalStorageから読み込み
      const localResult = await this.localStorage.load<Todo[]>(STORAGE_KEYS.TODOS);
      
      if (localResult.success && localResult.data) {
        // データバリデーション
        const validatedTodos: Todo[] = [];
        for (const todo of localResult.data) {
          const validation = validateData(TodoSchema, todo);
          if (validation.success) {
            validatedTodos.push(validation.data!);
          }
        }
        
        // IndexedDBにも保存（マイグレーション）
        if (validatedTodos.length > 0) {
          await this.saveTodos(validatedTodos);
        }
        
        return { success: true, data: validatedTodos };
      }

      return { success: true, data: [] };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof StorageError ? error.message : 'Failed to load todos',
          code: error instanceof StorageError ? error.code : 'LOAD_ERROR'
        }
      };
    }
  }

  // Categories関連の操作
  async saveCategories(categories: Category[]): Promise<StorageResult<Category[]>> {
    try {
      // データバリデーション
      const validatedCategories: Category[] = [];
      for (const category of categories) {
        const validation = validateData(CategorySchema, category);
        if (!validation.success) {
          throw new StorageError(
            `Invalid category data: ${validation.errors?.join(', ')}`,
            'VALIDATION_ERROR'
          );
        }
        validatedCategories.push(validation.data!);
      }

      // LocalStorageに保存
      const localResult = await this.localStorage.save(STORAGE_KEYS.CATEGORIES, validatedCategories);
      
      // IndexedDBに保存
      const indexedResults = await Promise.all(
        validatedCategories.map(category => this.indexedDB.save(STORES.CATEGORIES, category))
      );

      const hasIndexedDBError = indexedResults.some(result => !result.success);
      if (hasIndexedDBError && localResult.success) {
        console.warn('IndexedDB save failed, using LocalStorage as fallback');
        return localResult;
      }

      return { success: true, data: validatedCategories };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof StorageError ? error.message : 'Failed to save categories',
          code: error instanceof StorageError ? error.code : 'SAVE_ERROR'
        }
      };
    }
  }

  async loadCategories(): Promise<StorageResult<Category[]>> {
    try {
      // まずIndexedDBから読み込み
      const indexedResult = await this.indexedDB.loadAll<Category>(STORES.CATEGORIES);
      
      if (indexedResult.success && indexedResult.data && indexedResult.data.length > 0) {
        const validatedCategories: Category[] = [];
        for (const category of indexedResult.data) {
          const validation = validateData(CategorySchema, category);
          if (validation.success) {
            validatedCategories.push(validation.data!);
          }
        }
        return { success: true, data: validatedCategories };
      }

      // LocalStorageから読み込み
      const localResult = await this.localStorage.load<Category[]>(STORAGE_KEYS.CATEGORIES);
      
      if (localResult.success && localResult.data) {
        const validatedCategories: Category[] = [];
        for (const category of localResult.data) {
          const validation = validateData(CategorySchema, category);
          if (validation.success) {
            validatedCategories.push(validation.data!);
          }
        }
        
        // IndexedDBにも保存
        if (validatedCategories.length > 0) {
          await this.saveCategories(validatedCategories);
        }
        
        return { success: true, data: validatedCategories };
      }

      return { success: true, data: [] };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof StorageError ? error.message : 'Failed to load categories',
          code: error instanceof StorageError ? error.code : 'LOAD_ERROR'
        }
      };
    }
  }

  // データのエクスポート機能
  async exportData(): Promise<StorageResult<ExportData>> {
    try {
      const todosResult = await this.loadTodos();
      const categoriesResult = await this.loadCategories();

      if (!todosResult.success) {
        return {
          success: false,
          error: todosResult.error
        };
      }

      if (!categoriesResult.success) {
        return {
          success: false,
          error: categoriesResult.error
        };
      }

      const exportData: ExportData = {
        todos: todosResult.data || [],
        categories: categoriesResult.data || [],
        exportedAt: new Date().toISOString(),
        version: '1.0.0'
      };

      return { success: true, data: exportData };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to export data',
          code: 'EXPORT_ERROR'
        }
      };
    }
  }

  // データのインポート機能
  async importData(exportData: ExportData): Promise<StorageResult<void>> {
    try {
      // データバリデーション
      if (!exportData.todos || !Array.isArray(exportData.todos)) {
        throw new StorageError('Invalid todos data in import', 'INVALID_IMPORT_DATA');
      }

      if (!exportData.categories || !Array.isArray(exportData.categories)) {
        throw new StorageError('Invalid categories data in import', 'INVALID_IMPORT_DATA');
      }

      // バックアップを作成
      const backupResult = await this.createBackup();
      if (!backupResult.success) {
        console.warn('Failed to create backup before import:', backupResult.error);
      }

      // データをインポート
      const categoriesResult = await this.saveCategories(exportData.categories);
      if (!categoriesResult.success) {
        throw new StorageError(
          `Failed to import categories: ${categoriesResult.error?.message}`,
          'IMPORT_ERROR'
        );
      }

      const todosResult = await this.saveTodos(exportData.todos);
      if (!todosResult.success) {
        throw new StorageError(
          `Failed to import todos: ${todosResult.error?.message}`,
          'IMPORT_ERROR'
        );
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof StorageError ? error.message : 'Failed to import data',
          code: error instanceof StorageError ? error.code : 'IMPORT_ERROR'
        }
      };
    }
  }

  // バックアップ作成
  async createBackup(): Promise<StorageResult<ExportData>> {
    try {
      const exportResult = await this.exportData();
      if (!exportResult.success) {
        return exportResult;
      }

      // バックアップをLocalStorageに保存
      const backupResult = await this.localStorage.save(
        STORAGE_KEYS.BACKUP,
        exportResult.data
      );

      if (!backupResult.success) {
        return {
          success: false,
          error: backupResult.error
        };
      }

      return exportResult;
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to create backup',
          code: 'BACKUP_ERROR'
        }
      };
    }
  }

  // バックアップから復元
  async restoreFromBackup(): Promise<StorageResult<void>> {
    try {
      const backupResult = await this.localStorage.load<ExportData>(STORAGE_KEYS.BACKUP);
      
      if (!backupResult.success || !backupResult.data) {
        return {
          success: false,
          error: {
            message: 'No backup data found',
            code: 'NO_BACKUP_DATA'
          }
        };
      }

      return await this.importData(backupResult.data);
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to restore from backup',
          code: 'RESTORE_ERROR'
        }
      };
    }
  }

  // 全データの削除
  async clearAllData(): Promise<StorageResult<void>> {
    try {
      // バックアップを作成
      await this.createBackup();

      // LocalStorageをクリア
      const localResult = await this.localStorage.clear();
      
      // IndexedDBをクリア
      const indexedResults = await Promise.all([
        this.indexedDB.clear(STORES.TODOS),
        this.indexedDB.clear(STORES.CATEGORIES),
        this.indexedDB.clear(STORES.SETTINGS)
      ]);

      const hasError = !localResult.success || indexedResults.some(result => !result.success);
      
      if (hasError) {
        return {
          success: false,
          error: {
            message: 'Failed to clear some data stores',
            code: 'CLEAR_ERROR'
          }
        };
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to clear data',
          code: 'CLEAR_ERROR'
        }
      };
    }
  }

  // ストレージの健全性チェック
  async healthCheck(): Promise<StorageResult<{ localStorage: boolean; indexedDB: boolean }>> {
    try {
      // LocalStorageのテスト
      const localTest = await this.localStorage.save('__health_check__', 'test');
      const localHealthy = localTest.success;
      if (localHealthy) {
        await this.localStorage.remove('__health_check__');
      }

      // IndexedDBのテスト
      let indexedHealthy = false;
      try {
        const testData = { id: '__health_check__', test: true };
        const indexedTest = await this.indexedDB.save(STORES.SETTINGS, testData);
        indexedHealthy = indexedTest.success;
        if (indexedHealthy) {
          await this.indexedDB.remove(STORES.SETTINGS, '__health_check__');
        }
      } catch {
        indexedHealthy = false;
      }

      return {
        success: true,
        data: {
          localStorage: localHealthy,
          indexedDB: indexedHealthy
        }
      };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Health check failed',
          code: 'HEALTH_CHECK_ERROR'
        }
      };
    }
  }
}

// シングルトンインスタンス
export const storageService = new StorageService();

// エクスポート用のヘルパー関数
export const downloadExportFile = (exportData: ExportData, filename?: string): void => {
  const dataStr = JSON.stringify(exportData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `todo-backup-${new Date().toISOString().split('T')[0]}.json`;
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};

// インポート用のヘルパー関数
export const readImportFile = (file: File): Promise<ExportData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string) as ExportData;
        resolve(data);
      } catch (error) {
        reject(new Error('Invalid JSON file'));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
};