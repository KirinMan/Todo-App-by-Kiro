/**
 * パフォーマンス最適化ユーティリティ
 * React.memo, useMemo, useCallback の最適化ヘルパー関数群
 * 要件: 6.1, 6.4, 6.5 - パフォーマンス最適化の実装
 */

import { useCallback, useMemo, useRef, useEffect } from 'react';

/**
 * 深い比較を行うReact.memoのcompare関数
 * オブジェクトや配列の深い比較を行い、不要な再レンダリングを防ぐ
 */
export const deepCompare = <T extends Record<string, any>>(prevProps: T, nextProps: T): boolean => {
  const prevKeys = Object.keys(prevProps);
  const nextKeys = Object.keys(nextProps);

  if (prevKeys.length !== nextKeys.length) {
    return false;
  }

  for (const key of prevKeys) {
    const prevValue = prevProps[key];
    const nextValue = nextProps[key];

    if (typeof prevValue === 'object' && typeof nextValue === 'object') {
      if (prevValue === null || nextValue === null) {
        if (prevValue !== nextValue) return false;
      } else if (Array.isArray(prevValue) && Array.isArray(nextValue)) {
        if (!arrayEquals(prevValue, nextValue)) return false;
      } else if (!objectEquals(prevValue, nextValue)) {
        return false;
      }
    } else if (prevValue !== nextValue) {
      return false;
    }
  }

  return true;
};

/**
 * 配列の深い比較
 */
const arrayEquals = (a: any[], b: any[]): boolean => {
  if (a.length !== b.length) return false;
  
  for (let i = 0; i < a.length; i++) {
    if (typeof a[i] === 'object' && typeof b[i] === 'object') {
      if (!objectEquals(a[i], b[i])) return false;
    } else if (a[i] !== b[i]) {
      return false;
    }
  }
  
  return true;
};

/**
 * オブジェクトの深い比較
 */
const objectEquals = (a: Record<string, any>, b: Record<string, any>): boolean => {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  
  if (keysA.length !== keysB.length) return false;
  
  for (const key of keysA) {
    if (typeof a[key] === 'object' && typeof b[key] === 'object') {
      if (a[key] === null || b[key] === null) {
        if (a[key] !== b[key]) return false;
      } else if (Array.isArray(a[key]) && Array.isArray(b[key])) {
        if (!arrayEquals(a[key], b[key])) return false;
      } else if (!objectEquals(a[key], b[key])) {
        return false;
      }
    } else if (a[key] !== b[key]) {
      return false;
    }
  }
  
  return true;
};

/**
 * 安定したコールバック関数を作成するカスタムフック
 * 依存配列が変更されない限り、同じ関数参照を返す
 */
export const useStableCallback = <T extends (...args: any[]) => any>(
  callback: T,
  deps: React.DependencyList
): T => {
  const callbackRef = useRef<T>(callback);
  const depsRef = useRef(deps);

  // 依存配列が変更された場合のみコールバックを更新
  if (!arrayEquals(depsRef.current, deps)) {
    callbackRef.current = callback;
    depsRef.current = deps;
  }

  return useCallback(callbackRef.current, deps);
};

/**
 * 重い計算をメモ化するカスタムフック
 * 計算結果をキャッシュし、依存配列が変更されない限り再計算を避ける
 */
export const useHeavyComputation = <T>(
  computeFn: () => T,
  deps: React.DependencyList
): T => {
  return useMemo(computeFn, deps);
};

/**
 * デバウンスされた値を返すカスタムフック
 * 値の変更を遅延させ、頻繁な更新を防ぐ
 */
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

/**
 * スロットルされたコールバックを返すカスタムフック
 * 関数の実行頻度を制限する
 */
export const useThrottle = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T => {
  const lastRun = useRef(Date.now());

  return useCallback(
    ((...args) => {
      if (Date.now() - lastRun.current >= delay) {
        callback(...args);
        lastRun.current = Date.now();
      }
    }) as T,
    [callback, delay]
  );
};

/**
 * 前の値を記憶するカスタムフック
 * 値の変更を検知し、前の値と比較する際に使用
 */
export const usePrevious = <T>(value: T): T | undefined => {
  const ref = useRef<T>();
  
  useEffect(() => {
    ref.current = value;
  });
  
  return ref.current;
};

/**
 * コンポーネントのマウント状態を追跡するカスタムフック
 * メモリリークを防ぐために使用
 */
export const useIsMounted = (): React.MutableRefObject<boolean> => {
  const isMountedRef = useRef(true);
  
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  
  return isMountedRef;
};

/**
 * 仮想化リストの最適化設定
 */
export const VIRTUALIZATION_CONFIG = {
  // 仮想化を有効にするアイテム数の閾値
  THRESHOLD: 50,
  // デフォルトのアイテム高さ
  DEFAULT_ITEM_HEIGHT: 120,
  // モバイル用のアイテム高さ
  MOBILE_ITEM_HEIGHT: 100,
  // 最大表示高さ
  MAX_HEIGHT: 600,
  // モバイル用の最大表示高さ
  MOBILE_MAX_HEIGHT: 400,
  // オーバースキャン（画面外にレンダリングするアイテム数）
  OVERSCAN: 5,
} as const;

/**
 * 画像の遅延読み込み用のIntersection Observer設定
 */
export const LAZY_LOADING_CONFIG = {
  // 画像が表示される前のマージン
  rootMargin: '50px',
  // 表示される割合の閾値
  threshold: 0.1,
} as const;

/**
 * 画像の遅延読み込みを実装するカスタムフック
 */
export const useLazyLoading = (
  ref: React.RefObject<HTMLElement>,
  options: IntersectionObserverInit = LAZY_LOADING_CONFIG
) => {
  const [isVisible, setIsVisible] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasLoaded) {
          setIsVisible(true);
          setHasLoaded(true);
          observer.unobserve(element);
        }
      },
      options
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [ref, options, hasLoaded]);

  return { isVisible, hasLoaded };
};

/**
 * パフォーマンス測定用のカスタムフック
 * 開発環境でのみ動作し、コンポーネントのレンダリング時間を測定
 */
export const usePerformanceMonitor = (componentName: string) => {
  const renderStartTime = useRef<number>();

  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      renderStartTime.current = performance.now();
    }
  });

  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && renderStartTime.current) {
      const renderTime = performance.now() - renderStartTime.current;
      if (renderTime > 16) { // 16ms以上の場合は警告
        console.warn(`${componentName} render time: ${renderTime.toFixed(2)}ms`);
      }
    }
  });
};

/**
 * メモリ使用量を監視するカスタムフック
 * 開発環境でのみ動作
 */
export const useMemoryMonitor = () => {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && 'memory' in performance) {
      const logMemoryUsage = () => {
        const memory = (performance as any).memory;
        console.log('Memory usage:', {
          used: `${Math.round(memory.usedJSHeapSize / 1024 / 1024)} MB`,
          total: `${Math.round(memory.totalJSHeapSize / 1024 / 1024)} MB`,
          limit: `${Math.round(memory.jsHeapSizeLimit / 1024 / 1024)} MB`,
        });
      };

      const interval = setInterval(logMemoryUsage, 10000); // 10秒ごと
      return () => clearInterval(interval);
    }
  }, []);
};

// useState のインポートを追加
import { useState } from 'react';