/**
 * ストレージ機能のテスト
 * LocalStorage, IndexedDB, StorageServiceのテスト
 */

import {
  LocalStorageManager,
  IndexedDBManager,
  StorageService,
  StorageError,
  downloadExportFile,
  readImportFile,
  storageService
} from '../storage';
import { Todo, Category } from '../types';

// モックデータ
const mockTodo: Todo = {
  id: 'test-todo-1',
  title: 'テストタスク',
  description: 'テスト用の説明',
  completed: false,
  priority: 'high',
  category: {
    id: 'test-category-1',
    name: 'テストカテゴリ',
    color: '#3B82F6'
  },
  dueDate: new Date('2024-12-31'),
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01')
};

const mockCategory: Category = {
  id: 'test-category-1',
  name: 'テストカテゴリ',
  color: '#3B82F6'
};

// LocalStorageのモック
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: jest.fn((index: number) => Object.keys(store)[index] || null)
  };
})();

// IndexedDBのモック
const indexedDBMock = {
  open: jest.fn(),
  deleteDatabase: jest.fn()
};

// グローバルモックの設定
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

Object.defineProperty(window, 'indexedDB', {
  value: indexedDBMock
});

describe('StorageError', () => {
  it('should create error with message and code', () => {
    const error = new StorageError('Test error', 'TEST_CODE');
    expect(error.message).toBe('Test error');
    expect(error.code).toBe('TEST_CODE');
    expect(error.name).toBe('StorageError');
  });

  it('should include original error', () => {
    const originalError = new Error('Original error');
    const error = new StorageError('Test error', 'TEST_CODE', originalError);
    expect(error.originalError).toBe(originalError);
  });
});

describe('LocalStorageManager', () => {
  let manager: LocalStorageManager;

  beforeEach(() => {
    manager = new LocalStorageManager();
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  describe('save', () => {
    it('should save data successfully', async () => {
      const result = await manager.save('test-key', { test: 'data' });
      
      expect(result.success).toBe(true);
      expect(result.data).toEqual({ test: 'data' });
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'test-key',
        JSON.stringify({ test: 'data' })
      );
    });

    it('should handle save errors', async () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Storage full');
      });

      const result = await manager.save('test-key', { test: 'data' });
      
      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('LOCALSTORAGE_ERROR');
      expect(result.error?.message).toContain('Storage full');
    });
  });

  describe('load', () => {
    it('should load data successfully', async () => {
      localStorageMock.setItem('test-key', JSON.stringify({ test: 'data' }));
      
      const result = await manager.load('test-key');
      
      expect(result.success).toBe(true);
      expect(result.data).toEqual({ test: 'data' });
    });

    it('should return undefined for non-existent key', async () => {
      const result = await manager.load('non-existent-key');
      
      expect(result.success).toBe(true);
      expect(result.data).toBeUndefined();
    });

    it('should handle JSON parse errors', async () => {
      localStorageMock.getItem.mockReturnValue('invalid json');
      
      const result = await manager.load('test-key');
      
      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('LOCALSTORAGE_ERROR');
    });
  });

  describe('remove', () => {
    it('should remove data successfully', async () => {
      const result = await manager.remove('test-key');
      
      expect(result.success).toBe(true);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('test-key');
    });
  });

  describe('clear', () => {
    it('should clear app-specific data', async () => {
      const result = await manager.clear();
      
      expect(result.success).toBe(true);
      // アプリ関連のキーが削除されることを確認
      expect(localStorageMock.removeItem).toHaveBeenCalledTimes(4);
    });
  });
});

describe('IndexedDBManager', () => {
  let manager: IndexedDBManager;
  let mockDB: any;
  let mockTransaction: any;
  let mockStore: any;

  beforeEach(() => {
    manager = new IndexedDBManager();
    
    mockStore = {
      put: jest.fn(),
      get: jest.fn(),
      getAll: jest.fn(),
      delete: jest.fn(),
      clear: jest.fn(),
      createIndex: jest.fn()
    };

    mockTransaction = {
      objectStore: jest.fn().mockReturnValue(mockStore)
    };

    mockDB = {
      transaction: jest.fn().mockReturnValue(mockTransaction),
      createObjectStore: jest.fn().mockReturnValue(mockStore),
      objectStoreNames: {
        contains: jest.fn().mockReturnValue(false)
      }
    };

    const mockRequest = {
      result: mockDB,
      onsuccess: null as any,
      onerror: null as any,
      onupgradeneeded: null as any
    };

    indexedDBMock.open.mockReturnValue(mockRequest);

    // 非同期でonsuccess を呼び出す
    setTimeout(() => {
      if (mockRequest.onsuccess) {
        mockRequest.onsuccess();
      }
    }, 0);
  });

  describe('save', () => {
    it('should save data to IndexedDB', async () => {
      const putRequest = { onsuccess: null as any, onerror: null as any };
      mockStore.put.mockReturnValue(putRequest);

      const savePromise = manager.save('todos', mockTodo);

      // 非同期でonsuccess を呼び出す
      setTimeout(() => {
        if (putRequest.onsuccess) {
          putRequest.onsuccess();
        }
      }, 0);

      const result = await savePromise;
      
      expect(result.success).toBe(true);
      expect(result.data).toBe(mockTodo);
    });
  });

  describe('load', () => {
    it('should load data from IndexedDB', async () => {
      const getRequest = { 
        result: mockTodo,
        onsuccess: null as any, 
        onerror: null as any 
      };
      mockStore.get.mockReturnValue(getRequest);

      const loadPromise = manager.load('todos', 'test-todo-1');

      setTimeout(() => {
        if (getRequest.onsuccess) {
          getRequest.onsuccess();
        }
      }, 0);

      const result = await loadPromise;
      
      expect(result.success).toBe(true);
      expect(result.data).toBe(mockTodo);
    });
  });

  describe('loadAll', () => {
    it('should load all data from IndexedDB', async () => {
      const getAllRequest = { 
        result: [mockTodo],
        onsuccess: null as any, 
        onerror: null as any 
      };
      mockStore.getAll.mockReturnValue(getAllRequest);

      const loadPromise = manager.loadAll('todos');

      setTimeout(() => {
        if (getAllRequest.onsuccess) {
          getAllRequest.onsuccess();
        }
      }, 0);

      const result = await loadPromise;
      
      expect(result.success).toBe(true);
      expect(result.data).toEqual([mockTodo]);
    });
  });
});

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    service = new StorageService();
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  describe('saveTodos and loadTodos', () => {
    it('should save and load todos successfully', async () => {
      const todos = [mockTodo];
      
      const saveResult = await service.saveTodos(todos);
      expect(saveResult.success).toBe(true);

      const loadResult = await service.loadTodos();
      expect(loadResult.success).toBe(true);
      expect(loadResult.data).toHaveLength(1);
    });

    it('should validate todo data before saving', async () => {
      const invalidTodo = { ...mockTodo, title: '' }; // 無効なタイトル
      
      const result = await service.saveTodos([invalidTodo as Todo]);
      
      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('saveCategories and loadCategories', () => {
    it('should save and load categories successfully', async () => {
      const categories = [mockCategory];
      
      const saveResult = await service.saveCategories(categories);
      expect(saveResult.success).toBe(true);

      const loadResult = await service.loadCategories();
      expect(loadResult.success).toBe(true);
      expect(loadResult.data).toHaveLength(1);
    });
  });

  describe('exportData', () => {
    it('should export all data successfully', async () => {
      await service.saveTodos([mockTodo]);
      await service.saveCategories([mockCategory]);
      
      const result = await service.exportData();
      
      expect(result.success).toBe(true);
      expect(result.data?.todos).toHaveLength(1);
      expect(result.data?.categories).toHaveLength(1);
      expect(result.data?.version).toBe('1.0.0');
      expect(result.data?.exportedAt).toBeDefined();
    });
  });

  describe('importData', () => {
    it('should import data successfully', async () => {
      const exportData = {
        todos: [mockTodo],
        categories: [mockCategory],
        exportedAt: new Date().toISOString(),
        version: '1.0.0'
      };
      
      const result = await service.importData(exportData);
      
      expect(result.success).toBe(true);
    });

    it('should handle invalid import data', async () => {
      const invalidData = {
        todos: 'invalid',
        categories: [],
        exportedAt: new Date().toISOString(),
        version: '1.0.0'
      } as any;
      
      const result = await service.importData(invalidData);
      
      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('INVALID_IMPORT_DATA');
    });
  });

  describe('createBackup and restoreFromBackup', () => {
    it('should create and restore backup successfully', async () => {
      await service.saveTodos([mockTodo]);
      await service.saveCategories([mockCategory]);
      
      const backupResult = await service.createBackup();
      expect(backupResult.success).toBe(true);

      // データをクリア
      await service.clearAllData();

      // バックアップから復元
      const restoreResult = await service.restoreFromBackup();
      expect(restoreResult.success).toBe(true);

      // データが復元されていることを確認
      const todosResult = await service.loadTodos();
      expect(todosResult.data).toHaveLength(1);
    });
  });

  describe('healthCheck', () => {
    it('should perform health check', async () => {
      const result = await service.healthCheck();
      
      expect(result.success).toBe(true);
      expect(result.data?.localStorage).toBeDefined();
      expect(result.data?.indexedDB).toBeDefined();
    });
  });
});

describe('Helper functions', () => {
  describe('downloadExportFile', () => {
    it('should create download link', () => {
      // DOM要素のモック
      const mockLink = {
        href: '',
        download: '',
        click: jest.fn()
      };
      
      const createElementSpy = jest.spyOn(document, 'createElement')
        .mockReturnValue(mockLink as any);
      const appendChildSpy = jest.spyOn(document.body, 'appendChild')
        .mockImplementation(() => mockLink as any);
      const removeChildSpy = jest.spyOn(document.body, 'removeChild')
        .mockImplementation(() => mockLink as any);

      // URL.createObjectURLのモック
      global.URL.createObjectURL = jest.fn().mockReturnValue('blob:test-url');
      global.URL.revokeObjectURL = jest.fn();

      const exportData = {
        todos: [mockTodo],
        categories: [mockCategory],
        exportedAt: new Date().toISOString(),
        version: '1.0.0'
      };

      downloadExportFile(exportData, 'test-backup.json');

      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(mockLink.download).toBe('test-backup.json');
      expect(mockLink.click).toHaveBeenCalled();
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();

      // クリーンアップ
      createElementSpy.mockRestore();
      appendChildSpy.mockRestore();
      removeChildSpy.mockRestore();
    });
  });

  describe('readImportFile', () => {
    it('should read JSON file successfully', async () => {
      const exportData = {
        todos: [mockTodo],
        categories: [mockCategory],
        exportedAt: new Date().toISOString(),
        version: '1.0.0'
      };

      const mockFile = new File(
        [JSON.stringify(exportData)],
        'backup.json',
        { type: 'application/json' }
      );

      // FileReaderのモック
      const mockFileReader = {
        readAsText: jest.fn(),
        onload: null as any,
        onerror: null as any,
        result: JSON.stringify(exportData)
      };

      (global as any).FileReader = jest.fn().mockImplementation(() => mockFileReader);

      const readPromise = readImportFile(mockFile);

      // 非同期でonloadを呼び出す
      setTimeout(() => {
        if (mockFileReader.onload) {
          mockFileReader.onload({ target: mockFileReader } as any);
        }
      }, 0);

      const result = await readPromise;
      
      expect(result).toEqual(exportData);
      expect(mockFileReader.readAsText).toHaveBeenCalledWith(mockFile);
    });

    it('should handle invalid JSON', async () => {
      const mockFile = new File(['invalid json'], 'backup.json');

      const mockFileReader = {
        readAsText: jest.fn(),
        onload: null as any,
        onerror: null as any,
        result: 'invalid json'
      };

      (global as any).FileReader = jest.fn().mockImplementation(() => mockFileReader);

      const readPromise = readImportFile(mockFile);

      setTimeout(() => {
        if (mockFileReader.onload) {
          mockFileReader.onload({ target: mockFileReader } as any);
        }
      }, 0);

      await expect(readPromise).rejects.toThrow('Invalid JSON file');
    });
  });
});

describe('Singleton storageService', () => {
  it('should export singleton instance', () => {
    expect(storageService).toBeInstanceOf(StorageService);
  });
});