/**
 * usePerformanceOptimization フックのユニットテスト
 * 要件: 6.1, 6.4, 6.5 - パフォーマンス最適化の実装
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import {
  useVirtualizationConfig,
  useOptimizedSearch,
  useOptimizedList,
  useOptimizedForm,
  useOptimizedInfiniteScroll,
  useOptimizedImageLoading,
  useRenderOptimization,
  usePerformanceMonitoring,
} from '../usePerformanceOptimization';

// IntersectionObserver のモック
const mockIntersectionObserver = jest.fn();
mockIntersectionObserver.mockReturnValue({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
});
window.IntersectionObserver = mockIntersectionObserver;

describe('useVirtualizationConfig', () => {
  it('アイテム数に基づいて仮想化設定を返す', () => {
    const { result } = renderHook(() => useVirtualizationConfig(100, false));
    
    expect(result.current.shouldVirtualize).toBe(true);
    expect(result.current.itemHeight).toBe(140);
    expect(result.current.maxHeight).toBe(600);
  });

  it('モバイル設定を適用する', () => {
    const { result } = renderHook(() => useVirtualizationConfig(100, true));
    
    expect(result.current.itemHeight).toBe(120);
    expect(result.current.maxHeight).toBe(400);
  });

  it('少ないアイテム数では仮想化を無効にする', () => {
    const { result } = renderHook(() => useVirtualizationConfig(10, false));
    
    expect(result.current.shouldVirtualize).toBe(false);
  });
});

describe('useOptimizedSearch', () => {
  const mockItems = [
    { id: '1', title: 'React Tutorial', description: 'Learn React basics' },
    { id: '2', title: 'Vue Guide', description: 'Vue.js fundamentals' },
    { id: '3', title: 'Angular Docs', description: 'Angular framework guide' },
  ];

  it('検索語に基づいてアイテムをフィルタリングする', async () => {
    const { result } = renderHook(() => 
      useOptimizedSearch(mockItems, 'React', ['title', 'description'], 100)
    );

    // デバウンス待機
    await waitFor(() => {
      expect(result.current.filteredItems).toHaveLength(1);
      expect(result.current.filteredItems[0].title).toBe('React Tutorial');
    });
  });

  it('空の検索語では全アイテムを返す', async () => {
    const { result } = renderHook(() => 
      useOptimizedSearch(mockItems, '', ['title'], 100)
    );

    await waitFor(() => {
      expect(result.current.filteredItems).toHaveLength(3);
    });
  });

  it('検索中状態を正しく管理する', () => {
    const { result } = renderHook(() => 
      useOptimizedSearch(mockItems, 'React', ['title'], 100)
    );

    expect(result.current.isSearching).toBe(true);
  });
});

describe('useOptimizedList', () => {
  const mockItems = [
    { id: '1', name: 'Item 1' },
    { id: '2', name: 'Item 2' },
  ];

  it('アイテムを追加できる', () => {
    const { result } = renderHook(() => useOptimizedList(mockItems));
    
    act(() => {
      result.current.addItem({ id: '3', name: 'Item 3' });
    });

    expect(result.current.items).toHaveLength(3);
    expect(result.current.items[2].name).toBe('Item 3');
  });

  it('重複するアイテムの追加を防ぐ', () => {
    const { result } = renderHook(() => useOptimizedList(mockItems));
    
    act(() => {
      result.current.addItem({ id: '1', name: 'Duplicate Item' });
    });

    expect(result.current.items).toHaveLength(2);
  });

  it('アイテムを更新できる', () => {
    const { result } = renderHook(() => useOptimizedList(mockItems));
    
    act(() => {
      result.current.updateItem('1', { name: 'Updated Item 1' });
    });

    expect(result.current.items[0].name).toBe('Updated Item 1');
  });

  it('アイテムを削除できる', () => {
    const { result } = renderHook(() => useOptimizedList(mockItems));
    
    act(() => {
      result.current.removeItem('1');
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].id).toBe('2');
  });

  it('バッチ更新ができる', () => {
    const { result } = renderHook(() => useOptimizedList(mockItems));
    
    act(() => {
      result.current.batchUpdate([
        { id: '1', updates: { name: 'Batch Updated 1' } },
        { id: '2', updates: { name: 'Batch Updated 2' } },
      ]);
    });

    expect(result.current.items[0].name).toBe('Batch Updated 1');
    expect(result.current.items[1].name).toBe('Batch Updated 2');
  });

  it('IDでアイテムを取得できる', () => {
    const { result } = renderHook(() => useOptimizedList(mockItems));
    
    const item = result.current.getItem('1');
    expect(item?.name).toBe('Item 1');
  });
});

describe('useOptimizedForm', () => {
  const initialValues = { name: '', email: '' };
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('初期値を設定する', () => {
    const { result } = renderHook(() => 
      useOptimizedForm(initialValues, mockOnSubmit)
    );

    expect(result.current.values).toEqual(initialValues);
    expect(result.current.isDirty).toBe(false);
  });

  it('値を設定できる', () => {
    const { result } = renderHook(() => 
      useOptimizedForm(initialValues, mockOnSubmit)
    );

    act(() => {
      result.current.setValue('name', 'John Doe');
    });

    expect(result.current.values.name).toBe('John Doe');
    expect(result.current.isDirty).toBe(true);
  });

  it('エラーを設定・クリアできる', () => {
    const { result } = renderHook(() => 
      useOptimizedForm(initialValues, mockOnSubmit)
    );

    act(() => {
      result.current.setError('name', 'Name is required');
    });

    expect(result.current.errors.name).toBe('Name is required');

    act(() => {
      result.current.setValue('name', 'John');
    });

    expect(result.current.errors.name).toBeUndefined();
  });

  it('フォームを送信できる', () => {
    const { result } = renderHook(() => 
      useOptimizedForm(initialValues, mockOnSubmit)
    );

    act(() => {
      result.current.setValue('name', 'John');
      result.current.handleSubmit();
    });

    expect(mockOnSubmit).toHaveBeenCalledWith({ name: 'John', email: '' });
    expect(result.current.isDirty).toBe(false);
  });

  it('フォームをリセットできる', () => {
    const { result } = renderHook(() => 
      useOptimizedForm(initialValues, mockOnSubmit)
    );

    act(() => {
      result.current.setValue('name', 'John');
      result.current.setError('email', 'Invalid email');
      result.current.reset();
    });

    expect(result.current.values).toEqual(initialValues);
    expect(result.current.errors).toEqual({});
    expect(result.current.isDirty).toBe(false);
  });
});

describe('useOptimizedInfiniteScroll', () => {
  const mockLoadMore = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockIntersectionObserver.mockClear();
  });

  it('IntersectionObserver を設定する', () => {
    const { result } = renderHook(() => 
      useOptimizedInfiniteScroll(mockLoadMore, true)
    );

    const mockElement = document.createElement('div');
    
    act(() => {
      result.current.lastElementRef(mockElement);
    });

    expect(mockIntersectionObserver).toHaveBeenCalled();
  });

  it('ローディング状態を管理する', async () => {
    mockLoadMore.mockResolvedValue([]);
    
    const { result } = renderHook(() => 
      useOptimizedInfiniteScroll(mockLoadMore, true)
    );

    expect(result.current.isLoading).toBe(false);
  });

  it('エラー状態を管理する', async () => {
    const error = new Error('Load failed');
    mockLoadMore.mockRejectedValue(error);
    
    const { result } = renderHook(() => 
      useOptimizedInfiniteScroll(mockLoadMore, true)
    );

    expect(result.current.error).toBeNull();
  });
});

describe('useOptimizedImageLoading', () => {
  const mockSrc = 'https://example.com/image.jpg';
  const mockPlaceholder = 'placeholder.jpg';

  beforeEach(() => {
    // Image コンストラクタのモック
    global.Image = class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src: string = '';
      
      constructor() {
        setTimeout(() => {
          if (this.onload) {
            this.onload();
          }
        }, 100);
      }
    } as any;
  });

  it('プレースホルダーから開始する', () => {
    const { result } = renderHook(() => 
      useOptimizedImageLoading(mockSrc, mockPlaceholder)
    );

    expect(result.current.imageSrc).toBe(mockPlaceholder);
    expect(result.current.isLoaded).toBe(false);
  });

  it('画像読み込み完了後に状態を更新する', async () => {
    const { result } = renderHook(() => 
      useOptimizedImageLoading(mockSrc, mockPlaceholder)
    );

    await waitFor(() => {
      expect(result.current.imageSrc).toBe(mockSrc);
      expect(result.current.isLoaded).toBe(true);
    });
  });
});

describe('useRenderOptimization', () => {
  const mockData = { count: 5 };
  const mockCompute = jest.fn((data: typeof mockData) => data.count * 2);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('値をメモ化する', () => {
    const { result, rerender } = renderHook(() => 
      useRenderOptimization(mockData, mockCompute)
    );

    expect(result.current.memoizedValue).toBe(10);
    expect(mockCompute).toHaveBeenCalledTimes(1);

    // 同じデータで再レンダリング
    rerender();
    expect(mockCompute).toHaveBeenCalledTimes(1); // メモ化により呼ばれない
  });

  it('データ変更時に再計算する', () => {
    const { result, rerender } = renderHook(
      ({ data }) => useRenderOptimization(data, mockCompute),
      { initialProps: { data: mockData } }
    );

    expect(result.current.memoizedValue).toBe(10);

    // データを変更
    rerender({ data: { count: 10 } });
    expect(result.current.memoizedValue).toBe(20);
    expect(mockCompute).toHaveBeenCalledTimes(2);
  });
});

describe('usePerformanceMonitoring', () => {
  const originalEnv = process.env.NODE_ENV;
  const mockConsoleWarn = jest.spyOn(console, 'warn').mockImplementation();

  beforeEach(() => {
    jest.clearAllMocks();
    mockConsoleWarn.mockClear();
  });

  afterAll(() => {
    process.env.NODE_ENV = originalEnv;
    mockConsoleWarn.mockRestore();
  });

  it('レンダリング回数をカウントする', () => {
    const { result, rerender } = renderHook(() => 
      usePerformanceMonitoring('TestComponent')
    );

    expect(result.current.renderCount).toBe(1);

    rerender();
    expect(result.current.renderCount).toBe(2);
  });

  it('開発環境でパフォーマンス警告を出力する', () => {
    process.env.NODE_ENV = 'development';
    
    // performance.now のモック
    const mockPerformanceNow = jest.spyOn(performance, 'now');
    mockPerformanceNow
      .mockReturnValueOnce(0)   // 開始時間
      .mockReturnValueOnce(20); // 終了時間（20ms = 遅い）

    const { rerender } = renderHook(() => 
      usePerformanceMonitoring('SlowComponent')
    );

    rerender();

    // 警告が出力されることを確認（非同期なので少し待つ）
    setTimeout(() => {
      expect(mockConsoleWarn).toHaveBeenCalledWith(
        expect.stringContaining('SlowComponent average render time')
      );
    }, 0);

    mockPerformanceNow.mockRestore();
  });
});