/**
 * 遅延読み込み対応画像コンポーネント
 * パフォーマンス最適化のための画像遅延読み込み実装
 * 要件: 6.4 - 画像の遅延読み込み実装
 */

import React, { useState, useRef, useEffect, memo } from 'react';
import { clsx } from 'clsx';
import { useLazyLoading } from '../../lib/performance-utils';

export interface LazyImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  placeholder?: string;
  fallback?: string;
  onLoad?: () => void;
  onError?: () => void;
  priority?: boolean;
  quality?: number;
  sizes?: string;
}

/**
 * 遅延読み込み対応画像コンポーネント
 */
export const LazyImage: React.FC<LazyImageProps> = memo(({
  src,
  alt,
  width,
  height,
  className,
  placeholder,
  fallback,
  onLoad,
  onError,
  priority = false,
  quality = 75,
  sizes,
}) => {
  const [imageState, setImageState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [imageSrc, setImageSrc] = useState<string>(placeholder || '');
  const imageRef = useRef<HTMLImageElement>(null);
  
  // 遅延読み込みの制御
  const { isVisible } = useLazyLoading(imageRef, {
    rootMargin: '50px',
    threshold: 0.1,
  });

  // 画像の読み込み処理
  useEffect(() => {
    if (!isVisible && !priority) return;

    const img = new Image();
    
    img.onload = () => {
      setImageSrc(src);
      setImageState('loaded');
      onLoad?.();
    };
    
    img.onerror = () => {
      if (fallback) {
        setImageSrc(fallback);
        setImageState('loaded');
      } else {
        setImageState('error');
      }
      onError?.();
    };
    
    img.src = src;
  }, [src, isVisible, priority, fallback, onLoad, onError]);

  // プレースホルダーの生成
  const generatePlaceholder = (w: number, h: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      // グラデーション背景
      const gradient = ctx.createLinearGradient(0, 0, w, h);
      gradient.addColorStop(0, '#f3f4f6');
      gradient.addColorStop(1, '#e5e7eb');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
      
      // アイコン描画
      ctx.fillStyle = '#9ca3af';
      ctx.font = `${Math.min(w, h) * 0.2}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('📷', w / 2, h / 2);
    }
    
    return canvas.toDataURL();
  };

  // デフォルトプレースホルダー
  const defaultPlaceholder = width && height 
    ? generatePlaceholder(width, height)
    : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjE4IiBmaWxsPSIjOWNhM2FmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+8J+TtzwvdGV4dD48L3N2Zz4=';

  return (
    <div
      ref={imageRef}
      className={clsx(
        'relative overflow-hidden bg-gray-100 dark:bg-gray-800',
        className
      )}
      style={{ width, height }}
    >
      {/* メイン画像 */}
      <img
        src={imageSrc || defaultPlaceholder}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        className={clsx(
          'transition-opacity duration-300',
          imageState === 'loaded' ? 'opacity-100' : 'opacity-0',
          'w-full h-full object-cover'
        )}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
      />

      {/* ローディング状態 */}
      {imageState === 'loading' && (isVisible || priority) && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* エラー状態 */}
      {imageState === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
          <svg
            className="w-12 h-12 mb-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          <span className="text-sm">画像を読み込めませんでした</span>
        </div>
      )}

      {/* プログレッシブ読み込み効果 */}
      {imageState === 'loading' && (
        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 animate-pulse">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
        </div>
      )}
    </div>
  );
});

LazyImage.displayName = 'LazyImage';

/**
 * 画像プリロード用のユーティリティ関数
 */
export const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
};

/**
 * 複数画像の一括プリロード
 */
export const preloadImages = async (sources: string[]): Promise<void> => {
  try {
    await Promise.all(sources.map(preloadImage));
  } catch (error) {
    console.warn('Some images failed to preload:', error);
  }
};

/**
 * WebP対応チェック
 */
export const supportsWebP = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  
  return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
};

/**
 * AVIF対応チェック
 */
export const supportsAVIF = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  
  try {
    return canvas.toDataURL('image/avif').indexOf('data:image/avif') === 0;
  } catch {
    return false;
  }
};

/**
 * 最適な画像フォーマットを取得
 */
export const getOptimalImageFormat = (originalSrc: string): string => {
  if (supportsAVIF()) {
    return originalSrc.replace(/\.(jpg|jpeg|png)$/i, '.avif');
  } else if (supportsWebP()) {
    return originalSrc.replace(/\.(jpg|jpeg|png)$/i, '.webp');
  }
  return originalSrc;
};