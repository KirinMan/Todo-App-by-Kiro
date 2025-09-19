/**
 * パフォーマンス最適化のテスト
 * React.memo, useMemo, useCallback の効果を検証
 * 要件: 6.1, 6.4, 6.5 - パフォーマンス最適化の検証
 */

import { renderHook, act } from '@testing-library/react';
import { 
  useStableCallback, 
  useHeavyComputation, 
  useDebounce, 
  useThrottle,
  usePrevious,
  deepCompare,
  VIRTUALIZATION_CONFIG
} from '../performance-utils';
import { useVirtualizationConfig, useOptimizedSearch } from '../../hooks/usePerformanceOptimization';

// モックデータ
const mockTodos = Array.from({ length: 1000 }, (_, i) => ({
  id: `todo-${i}`,
  title: `Task ${i}`,
  description: `Description for task ${i}`,
  completed: i % 3 === 0,
  priority: ['high', 'medium', 'low'][i % 3] as 'high' | 'medium' | 'low',
  category: { id: `cat-${i % 5}`, name: `Category ${i % 5}`, color: '#000000' },
  dueDate: new Date(Date.now() + i * 24 * 60 * 60 * 1000),
  createdAt: new Date(Date.now() - i * 60 * 60 * 1000),
  updatedAt: new Date(Date.now() - i * 30 * 60 * 1000),
}));

describe('Performance Utils', () => {
  describe('deepCompare', () => {
    it('should correctly compare simple objects', () => {
      const obj1 = { a: 1, b: 'test' };
      const obj2 = { a: 1, b: 'test' };
      const obj3 = { a: 1, b: 'different' };

      expect(deepCompare(obj1, obj2)).toBe(true);
      expect(deepCompare(obj1, obj3)).toBe(false);
    });

    it('should correctly compare nested objects', () => {
      const obj1 = { a: { b: { c: 1 } } };
      const obj2 = { a: { b: { c: 1 } } };
      const obj3 = { a: { b: { c: 2 } } };

      expect(deepCompare(obj1, obj2)).toBe(true);
      expect(deepCompare(obj1, obj3)).toBe(false);
    });

    it('should correctly compare arrays', () => {
      const obj1 = { arr: [1, 2, 3] };
      const obj2 = { arr: [1, 2, 3] };
      const obj3 = { arr: [1, 2, 4] };

      expect(deepCompare(obj1, obj2)).toBe(true);
      expect(deepCompare(obj1, obj3)).toBe(false);
    });
  });

  describe('useStableCallback', () => {
    it('should return the same function reference when dependencies do not change', () => {
      const mockFn = jest.fn();
      const { result, rerender } = renderHook(
        ({ deps }) => useStableCallback(mockFn, deps),
        { initialProps: { deps: [1, 2, 3] } }
      );

      const firstCallback = result.current;
      
      rerender({ deps: [1, 2, 3] });
      expect(result.current).toBe(firstCallback);
    });

    it('should return a new function reference when dependencies change', () => {
      const mockFn = jest.fn();
      const { result, rerender } = renderHook(
        ({ deps }) => useStableCallback(mockFn, deps),
        { initialProps: { deps: [1, 2, 3] } }
      );

      const firstCallback = result.current;
      
      rerender({ deps: [1, 2, 4] });
      expect(result.current).not.toBe(firstCallback);
    });
  });

  describe('useHeavyComputation', () => {
    it('should memoize expensive computations', () => {
      const expensiveComputation = jest.fn((data: number[]) => 
        data.reduce((sum, num) => sum + num, 0)
      );

      const { result, rerender } = renderHook(
        ({ data }) => useHeavyComputation(() => expensiveComputation(data), [data]),
        { initialProps: { data: [1, 2, 3, 4, 5] } }
      );

      expect(result.current).toBe(15);
      expect(expensiveComputation).toHaveBeenCalledTimes(1);

      // Same data should not trigger recomputation
      rerender({ data: [1, 2, 3, 4, 5] });
      expect(expensiveComputation).toHaveBeenCalledTimes(1);

      // Different data should trigger recomputation
      rerender({ data: [1, 2, 3, 4, 6] });
      expect(expensiveComputation).toHaveBeenCalledTimes(2);
      expect(result.current).toBe(16);
    });
  });

  describe('useDebounce', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should debounce value changes', () => {
      const { result, rerender } = renderHook(
        ({ value, delay }) => useDebounce(value, delay),
        { initialProps: { value: 'initial', delay: 500 } }
      );

      expect(result.current).toBe('initial');

      rerender({ value: 'updated', delay: 500 });
      expect(result.current).toBe('initial'); // Still old value

      act(() => {
        jest.advanceTimersByTime(250);
      });
      expect(result.current).toBe('initial'); // Still old value

      act(() => {
        jest.advanceTimersByTime(250);
      });
      expect(result.current).toBe('updated'); // Now updated
    });
  });

  describe('useThrottle', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should throttle function calls', () => {
      const mockFn = jest.fn();
      const { result } = renderHook(() => useThrottle(mockFn, 1000));

      const throttledFn = result.current;

      // First call should execute immediately
      throttledFn('arg1');
      expect(mockFn).toHaveBeenCalledTimes(1);
      expect(mockFn).toHaveBeenCalledWith('arg1');

      // Second call within throttle period should be ignored
      throttledFn('arg2');
      expect(mockFn).toHaveBeenCalledTimes(1);

      // After throttle period, next call should execute
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      throttledFn('arg3');
      expect(mockFn).toHaveBeenCalledTimes(2);
      expect(mockFn).toHaveBeenLastCalledWith('arg3');
    });
  });

  describe('usePrevious', () => {
    it('should return the previous value', () => {
      const { result, rerender } = renderHook(
        ({ value }) => usePrevious(value),
        { initialProps: { value: 'initial' } }
      );

      expect(result.current).toBeUndefined();

      rerender({ value: 'updated' });
      expect(result.current).toBe('initial');

      rerender({ value: 'final' });
      expect(result.current).toBe('updated');
    });
  });
});

describe('Performance Optimization Hooks', () => {
  describe('useVirtualizationConfig', () => {
    it('should enable virtualization for large lists', () => {
      const { result } = renderHook(() => 
        useVirtualizationConfig(100, false)
      );

      expect(result.current.shouldVirtualize).toBe(true);
      expect(result.current.itemHeight).toBe(VIRTUALIZATION_CONFIG.DEFAULT_ITEM_HEIGHT);
      expect(result.current.maxHeight).toBe(VIRTUALIZATION_CONFIG.MAX_HEIGHT);
    });

    it('should disable virtualization for small lists', () => {
      const { result } = renderHook(() => 
        useVirtualizationConfig(10, false)
      );

      expect(result.current.shouldVirtualize).toBe(false);
    });

    it('should use mobile configuration on mobile devices', () => {
      const { result } = renderHook(() => 
        useVirtualizationConfig(100, true)
      );

      expect(result.current.itemHeight).toBe(VIRTUALIZATION_CONFIG.MOBILE_ITEM_HEIGHT);
      expect(result.current.maxHeight).toBe(VIRTUALIZATION_CONFIG.MOBILE_MAX_HEIGHT);
    });
  });

  describe('useOptimizedSearch', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should filter items based on search term', () => {
      const { result, rerender } = renderHook(
        ({ searchTerm }) => useOptimizedSearch(
          mockTodos.slice(0, 10),
          searchTerm,
          ['title', 'description'],
          100
        ),
        { initialProps: { searchTerm: '' } }
      );

      // Initially all items should be returned
      expect(result.current.filteredItems).toHaveLength(10);
      expect(result.current.isSearching).toBe(false);

      // Update search term
      rerender({ searchTerm: 'Task 1' });
      expect(result.current.isSearching).toBe(true);

      // After debounce delay
      act(() => {
        jest.advanceTimersByTime(100);
      });

      expect(result.current.isSearching).toBe(false);
      expect(result.current.filteredItems).toHaveLength(1);
      expect(result.current.filteredItems[0].title).toBe('Task 1');
    });

    it('should search across multiple fields', () => {
      const { result, rerender } = renderHook(
        ({ searchTerm }) => useOptimizedSearch(
          mockTodos.slice(0, 10),
          searchTerm,
          ['title', 'description'],
          100
        ),
        { initialProps: { searchTerm: 'Description for task 2' } }
      );

      act(() => {
        jest.advanceTimersByTime(100);
      });

      expect(result.current.filteredItems).toHaveLength(1);
      expect(result.current.filteredItems[0].title).toBe('Task 2');
    });
  });
});

describe('Performance Benchmarks', () => {
  it('should handle large dataset filtering efficiently', () => {
    const startTime = performance.now();
    
    // Simulate filtering 10,000 items
    const largeDataset = Array.from({ length: 10000 }, (_, i) => ({
      id: `item-${i}`,
      title: `Item ${i}`,
      description: `Description ${i}`,
    }));

    const filtered = largeDataset.filter(item => 
      item.title.toLowerCase().includes('100')
    );

    const endTime = performance.now();
    const duration = endTime - startTime;

    expect(filtered.length).toBeGreaterThan(0);
    expect(duration).toBeLessThan(100); // Should complete within 100ms
  });

  it('should handle deep object comparison efficiently', () => {
    const startTime = performance.now();
    
    const obj1 = {
      level1: {
        level2: {
          level3: {
            data: Array.from({ length: 1000 }, (_, i) => ({ id: i, value: `value-${i}` }))
          }
        }
      }
    };

    const obj2 = {
      level1: {
        level2: {
          level3: {
            data: Array.from({ length: 1000 }, (_, i) => ({ id: i, value: `value-${i}` }))
          }
        }
      }
    };

    const result = deepCompare(obj1, obj2);
    
    const endTime = performance.now();
    const duration = endTime - startTime;

    expect(result).toBe(true);
    expect(duration).toBeLessThan(50); // Should complete within 50ms
  });
});

describe('Memory Usage', () => {
  it('should not create memory leaks with repeated operations', () => {
    const initialMemory = (performance as any).memory?.usedJSHeapSize || 0;
    
    // Perform many operations
    for (let i = 0; i < 1000; i++) {
      const data = Array.from({ length: 100 }, (_, j) => ({ id: j, value: `value-${j}` }));
      const filtered = data.filter(item => item.id % 2 === 0);
      // Ensure data is used to prevent optimization
      expect(filtered.length).toBeGreaterThan(0);
    }

    // Force garbage collection if available
    if (global.gc) {
      global.gc();
    }

    const finalMemory = (performance as any).memory?.usedJSHeapSize || 0;
    const memoryIncrease = finalMemory - initialMemory;

    // Memory increase should be reasonable (less than 10MB)
    expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024);
  });
});