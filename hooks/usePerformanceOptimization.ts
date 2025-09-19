/**
 * パフォーマンス最適化カスタムフック
 * コンポーネントのパフォーマンス最適化を支援
 * 要件: 6.1, 6.4, 6.5 - パフォーマンス最適化の実装
 */

import { useCallback, useMemo, useRef, useEffect, useState } from 'react';
import { 
  useStableCallback, 
  useHeavyComputation, 
  useDebounce, 
  useThrottle,
  usePrevious,
  useIsMounted,
  VIRTUALIZATION_CONFIG
} from '../lib/performance-utils';

/**
 * 仮想化の設定を最適化するフック
 */
export const useVirtualizationConfig = (
  itemCount: number,
  isMobile: boolean = false
) => {
  return useMemo(() => {
    const shouldVirtualize = itemCount > VIRTUALIZATION_CONFIG.THRESHOLD;
    const itemHeight = isMobile 
      ? VIRTUALIZATION_CONFIG.MOBILE_ITEM_HEIGHT 
      : VIRTUALIZATION_CONFIG.DEFAULT_ITEM_HEIGHT;
    const maxHeight = isMobile 
      ? VIRTUALIZATION_CONFIG.MOBILE_MAX_HEIGHT 
      : VIRTUALIZATION_CONFIG.MAX_HEIGHT;

    return {
      shouldVirtualize,
      itemHeight,
      maxHeight,
      overscan: VIRTUALIZATION_CONFIG.OVERSCAN,
    };
  }, [itemCount, isMobile]);
};

/**
 * 検索機能の最適化フック
 */
export const useOptimizedSearch = <T>(
  items: T[],
  searchTerm: string,
  searchFields: (keyof T)[],
  debounceMs: number = 300
) => {
  const debouncedSearchTerm = useDebounce(searchTerm, debounceMs);
  
  const filteredItems = useMemo(() => {
    if (!debouncedSearchTerm.trim()) return items;
    
    const lowerSearchTerm = debouncedSearchTerm.toLowerCase();
    
    return items.filter(item => 
      searchFields.some(field => {
        const value = item[field];
        return typeof value === 'string' && 
               value.toLowerCase().includes(lowerSearchTerm);
      })
    );
  }, [items, debouncedSearchTerm, searchFields]);

  return {
    filteredItems,
    isSearching: searchTerm !== debouncedSearchTerm,
    searchTerm: debouncedSearchTerm,
  };
};

/**
 * リスト操作の最適化フック
 */
export const useOptimizedList = <T extends { id: string }>(
  initialItems: T[]
) => {
  const [items, setItems] = useState(initialItems);
  const itemsMapRef = useRef(new Map<string, T>());
  
  // アイテムマップの更新
  useEffect(() => {
    const newMap = new Map<string, T>();
    items.forEach(item => newMap.set(item.id, item));
    itemsMapRef.current = newMap;
  }, [items]);

  // 最適化されたアイテム追加
  const addItem = useCallback((item: T) => {
    setItems(prev => {
      if (itemsMapRef.current.has(item.id)) {
        return prev; // 重複を防ぐ
      }
      return [...prev, item];
    });
  }, []);

  // 最適化されたアイテム更新
  const updateItem = useCallback((id: string, updates: Partial<T>) => {
    setItems(prev => {
      const existingItem = itemsMapRef.current.get(id);
      if (!existingItem) return prev;
      
      return prev.map(item => 
        item.id === id ? { ...item, ...updates } : item
      );
    });
  }, []);

  // 最適化されたアイテム削除
  const removeItem = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  }, []);

  // 最適化されたバッチ更新
  const batchUpdate = useCallback((updates: Array<{ id: string; updates: Partial<T> }>) => {
    setItems(prev => {
      const updatesMap = new Map(updates.map(u => [u.id, u.updates]));
      
      return prev.map(item => {
        const itemUpdates = updatesMap.get(item.id);
        return itemUpdates ? { ...item, ...itemUpdates } : item;
      });
    });
  }, []);

  return {
    items,
    addItem,
    updateItem,
    removeItem,
    batchUpdate,
    getItem: useCallback((id: string) => itemsMapRef.current.get(id), []),
  };
};

/**
 * フォーム入力の最適化フック
 */
export const useOptimizedForm = <T extends Record<string, any>>(
  initialValues: T,
  onSubmit: (values: T) => void,
  debounceMs: number = 500
) => {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [isDirty, setIsDirty] = useState(false);
  
  const debouncedValues = useDebounce(values, debounceMs);
  const previousValues = usePrevious(values);

  // 値の変更検知
  useEffect(() => {
    if (previousValues && JSON.stringify(values) !== JSON.stringify(previousValues)) {
      setIsDirty(true);
    }
  }, [values, previousValues]);

  const setValue = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setValues(prev => ({ ...prev, [key]: value }));
    // エラーをクリア
    if (errors[key]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  }, [errors]);

  const setError = useCallback(<K extends keyof T>(key: K, error: string) => {
    setErrors(prev => ({ ...prev, [key]: error }));
  }, []);

  const handleSubmit = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    onSubmit(values);
    setIsDirty(false);
  }, [values, onSubmit]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setIsDirty(false);
  }, [initialValues]);

  return {
    values,
    debouncedValues,
    errors,
    isDirty,
    setValue,
    setError,
    handleSubmit,
    reset,
  };
};

/**
 * 無限スクロールの最適化フック
 */
export const useOptimizedInfiniteScroll = <T>(
  loadMore: () => Promise<T[]>,
  hasMore: boolean,
  threshold: number = 100
) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const isMounted = useIsMounted();

  const loadMoreThrottled = useThrottle(async () => {
    if (isLoading || !hasMore) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      await loadMore();
    } catch (err) {
      if (isMounted.current) {
        setError(err instanceof Error ? err.message : 'Failed to load more items');
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, 1000);

  const lastElementRef = useCallback((node: HTMLElement | null) => {
    if (isLoading) return;
    
    if (observerRef.current) {
      observerRef.current.disconnect();
    }
    
    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore) {
          loadMoreThrottled();
        }
      },
      { rootMargin: `${threshold}px` }
    );
    
    if (node) {
      observerRef.current.observe(node);
    }
  }, [isLoading, hasMore, loadMoreThrottled, threshold]);

  useEffect(() => {
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  return {
    lastElementRef,
    isLoading,
    error,
  };
};

/**
 * 画像遅延読み込みの最適化フック
 */
export const useOptimizedImageLoading = (
  src: string,
  placeholder?: string
) => {
  const [imageSrc, setImageSrc] = useState(placeholder || '');
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    
    img.onload = () => {
      setImageSrc(src);
      setIsLoaded(true);
      setHasError(false);
    };
    
    img.onerror = () => {
      setHasError(true);
      setIsLoaded(false);
    };
    
    img.src = src;
    
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [src]);

  return {
    imageSrc,
    isLoaded,
    hasError,
    imgRef,
  };
};

/**
 * レンダリング最適化のためのメモ化フック
 */
export const useRenderOptimization = <T>(
  data: T,
  computeExpensiveValue: (data: T) => any,
  dependencies: React.DependencyList = []
) => {
  const memoizedValue = useMemo(
    () => computeExpensiveValue(data),
    [data, ...dependencies]
  );

  const stableCallback = useStableCallback(
    computeExpensiveValue,
    [data, ...dependencies]
  );

  return {
    memoizedValue,
    stableCallback,
  };
};

/**
 * パフォーマンス監視フック
 */
export const usePerformanceMonitoring = (componentName: string) => {
  const renderCount = useRef(0);
  const renderTimes = useRef<number[]>([]);
  
  useEffect(() => {
    renderCount.current += 1;
    
    if (process.env.NODE_ENV === 'development') {
      const startTime = performance.now();
      
      return () => {
        const endTime = performance.now();
        const renderTime = endTime - startTime;
        renderTimes.current.push(renderTime);
        
        // 最新10回のレンダリング時間の平均を計算
        if (renderTimes.current.length > 10) {
          renderTimes.current = renderTimes.current.slice(-10);
        }
        
        const avgRenderTime = renderTimes.current.reduce((a, b) => a + b, 0) / renderTimes.current.length;
        
        if (avgRenderTime > 16) { // 60fps = 16.67ms
          console.warn(
            `${componentName} average render time: ${avgRenderTime.toFixed(2)}ms (${renderCount.current} renders)`
          );
        }
      };
    }
  });

  return {
    renderCount: renderCount.current,
    avgRenderTime: renderTimes.current.length > 0 
      ? renderTimes.current.reduce((a, b) => a + b, 0) / renderTimes.current.length 
      : 0,
  };
};