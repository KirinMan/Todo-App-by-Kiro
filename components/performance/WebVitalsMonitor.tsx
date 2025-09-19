/**
 * Core Web Vitals監視コンポーネント
 * パフォーマンス指標の測定と監視
 * 要件: 6.5 - Core Web Vitals の改善
 */

'use client';

import { useEffect } from 'react';

// Web Vitals の型定義
interface WebVitalMetric {
  name: 'CLS' | 'FID' | 'FCP' | 'LCP' | 'TTFB' | 'INP';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
  navigationType: 'navigate' | 'reload' | 'back-forward' | 'back-forward-cache';
}

// パフォーマンス閾値の定義
const PERFORMANCE_THRESHOLDS = {
  CLS: { good: 0.1, poor: 0.25 },
  FID: { good: 100, poor: 300 },
  FCP: { good: 1800, poor: 3000 },
  LCP: { good: 2500, poor: 4000 },
  TTFB: { good: 800, poor: 1800 },
  INP: { good: 200, poor: 500 },
} as const;

/**
 * メトリクスの評価を取得
 */
const getRating = (name: WebVitalMetric['name'], value: number): WebVitalMetric['rating'] => {
  const thresholds = PERFORMANCE_THRESHOLDS[name];
  if (value <= thresholds.good) return 'good';
  if (value <= thresholds.poor) return 'needs-improvement';
  return 'poor';
};

/**
 * Web Vitals データを送信
 */
const sendToAnalytics = (metric: WebVitalMetric) => {
  // 開発環境ではコンソールに出力
  if (process.env.NODE_ENV === 'development') {
    console.log('Web Vitals:', {
      name: metric.name,
      value: Math.round(metric.value),
      rating: metric.rating,
      delta: Math.round(metric.delta),
    });
  }

  // 本番環境では分析サービスに送信（例：Google Analytics）
  if (process.env.NODE_ENV === 'production' && typeof window !== 'undefined') {
    // Google Analytics 4 の例
    if ('gtag' in window) {
      (window as any).gtag('event', metric.name, {
        event_category: 'Web Vitals',
        event_label: metric.id,
        value: Math.round(metric.value),
        custom_map: {
          metric_rating: metric.rating,
        },
      });
    }

    // カスタム分析エンドポイントに送信する場合
    fetch('/api/analytics/web-vitals', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: metric.name,
        value: metric.value,
        rating: metric.rating,
        delta: metric.delta,
        id: metric.id,
        url: window.location.href,
        timestamp: Date.now(),
      }),
    }).catch((error) => {
      console.warn('Failed to send Web Vitals data:', error);
    });
  }
};

/**
 * パフォーマンス警告を表示
 */
const showPerformanceWarning = (metric: WebVitalMetric) => {
  if (metric.rating === 'poor' && process.env.NODE_ENV === 'development') {
    console.warn(
      `🚨 Poor ${metric.name} detected: ${Math.round(metric.value)}ms`,
      `\nThreshold: ${PERFORMANCE_THRESHOLDS[metric.name].poor}ms`,
      `\nConsider optimizing this metric for better user experience.`
    );
  }
};

/**
 * Web Vitals 監視コンポーネント
 */
export const WebVitalsMonitor: React.FC = () => {
  useEffect(() => {
    // Web Vitals ライブラリの動的インポート
    const loadWebVitals = async () => {
      try {
        const { getCLS, getFID, getFCP, getLCP, getTTFB } = await import('web-vitals');

        // Cumulative Layout Shift (CLS)
        getCLS((metric) => {
          const webVitalMetric: WebVitalMetric = {
            ...metric,
            rating: getRating('CLS', metric.value),
          };
          sendToAnalytics(webVitalMetric);
          showPerformanceWarning(webVitalMetric);
        });

        // First Input Delay (FID)
        getFID((metric) => {
          const webVitalMetric: WebVitalMetric = {
            ...metric,
            rating: getRating('FID', metric.value),
          };
          sendToAnalytics(webVitalMetric);
          showPerformanceWarning(webVitalMetric);
        });

        // First Contentful Paint (FCP)
        getFCP((metric) => {
          const webVitalMetric: WebVitalMetric = {
            ...metric,
            rating: getRating('FCP', metric.value),
          };
          sendToAnalytics(webVitalMetric);
          showPerformanceWarning(webVitalMetric);
        });

        // Largest Contentful Paint (LCP)
        getLCP((metric) => {
          const webVitalMetric: WebVitalMetric = {
            ...metric,
            rating: getRating('LCP', metric.value),
          };
          sendToAnalytics(webVitalMetric);
          showPerformanceWarning(webVitalMetric);
        });

        // Time to First Byte (TTFB)
        getTTFB((metric) => {
          const webVitalMetric: WebVitalMetric = {
            ...metric,
            rating: getRating('TTFB', metric.value),
          };
          sendToAnalytics(webVitalMetric);
          showPerformanceWarning(webVitalMetric);
        });

        // Interaction to Next Paint (INP) - 新しいメトリクス
        if ('onINP' in window) {
          const { onINP } = await import('web-vitals');
          onINP((metric) => {
            const webVitalMetric: WebVitalMetric = {
              ...metric,
              rating: getRating('INP', metric.value),
            };
            sendToAnalytics(webVitalMetric);
            showPerformanceWarning(webVitalMetric);
          });
        }
      } catch (error) {
        console.warn('Failed to load Web Vitals:', error);
      }
    };

    loadWebVitals();
  }, []);

  // カスタムパフォーマンス監視
  useEffect(() => {
    // ページ読み込み時間の監視
    const measurePageLoad = () => {
      if ('performance' in window && 'getEntriesByType' in performance) {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        
        if (navigation) {
          const pageLoadTime = navigation.loadEventEnd - navigation.fetchStart;
          const domContentLoadedTime = navigation.domContentLoadedEventEnd - navigation.fetchStart;
          
          if (process.env.NODE_ENV === 'development') {
            console.log('Page Performance:', {
              pageLoadTime: Math.round(pageLoadTime),
              domContentLoadedTime: Math.round(domContentLoadedTime),
              dnsLookupTime: Math.round(navigation.domainLookupEnd - navigation.domainLookupStart),
              tcpConnectionTime: Math.round(navigation.connectEnd - navigation.connectStart),
              serverResponseTime: Math.round(navigation.responseEnd - navigation.requestStart),
            });
          }
        }
      }
    };

    // ページ読み込み完了後に測定
    if (document.readyState === 'complete') {
      measurePageLoad();
    } else {
      window.addEventListener('load', measurePageLoad);
      return () => window.removeEventListener('load', measurePageLoad);
    }
  }, []);

  // リソース読み込み時間の監視
  useEffect(() => {
    const monitorResourceTiming = () => {
      if ('performance' in window && 'getEntriesByType' in performance) {
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        
        const slowResources = resources.filter(resource => {
          const loadTime = resource.responseEnd - resource.fetchStart;
          return loadTime > 1000; // 1秒以上かかったリソース
        });

        if (slowResources.length > 0 && process.env.NODE_ENV === 'development') {
          console.warn('Slow resources detected:', 
            slowResources.map(resource => ({
              name: resource.name,
              loadTime: Math.round(resource.responseEnd - resource.fetchStart),
              size: resource.transferSize,
            }))
          );
        }
      }
    };

    const observer = new PerformanceObserver((list) => {
      monitorResourceTiming();
    });

    try {
      observer.observe({ entryTypes: ['resource'] });
    } catch (error) {
      console.warn('Performance Observer not supported:', error);
    }

    return () => observer.disconnect();
  }, []);

  // メモリ使用量の監視（開発環境のみ）
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && 'memory' in performance) {
      const monitorMemory = () => {
        const memory = (performance as any).memory;
        const usedMB = Math.round(memory.usedJSHeapSize / 1024 / 1024);
        const totalMB = Math.round(memory.totalJSHeapSize / 1024 / 1024);
        const limitMB = Math.round(memory.jsHeapSizeLimit / 1024 / 1024);

        if (usedMB > limitMB * 0.8) {
          console.warn(`High memory usage detected: ${usedMB}MB / ${limitMB}MB`);
        }
      };

      const interval = setInterval(monitorMemory, 30000); // 30秒ごと
      return () => clearInterval(interval);
    }
  }, []);

  return null; // このコンポーネントは何もレンダリングしない
};

/**
 * パフォーマンス最適化のヒントを提供する関数
 */
export const getPerformanceHints = (): string[] => {
  const hints: string[] = [];

  if (typeof window !== 'undefined') {
    // 接続速度の確認
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
        hints.push('低速な接続が検出されました。画像の最適化を検討してください。');
      }
    }

    // デバイスメモリの確認
    if ('deviceMemory' in navigator) {
      const deviceMemory = (navigator as any).deviceMemory;
      if (deviceMemory <= 2) {
        hints.push('低メモリデバイスが検出されました。仮想化の使用を検討してください。');
      }
    }

    // CPU コア数の確認
    if (navigator.hardwareConcurrency <= 2) {
      hints.push('低性能CPUが検出されました。重い処理の最適化を検討してください。');
    }
  }

  return hints;
};

export default WebVitalsMonitor;