/**
 * ビューポート管理フック
 * 画面サイズ、向き、セーフエリアなどの情報を提供
 * 要件: 3.4 - 画面サイズに応じたレイアウト調整
 */

import { useState, useEffect } from 'react';

export interface ViewportInfo {
  width: number;
  height: number;
  orientation: 'portrait' | 'landscape';
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouch: boolean;
  safeAreaInsets: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  breakpoint: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

/**
 * ビューポート情報を取得するフック
 */
export const useViewport = (): ViewportInfo => {
  const [viewport, setViewport] = useState<ViewportInfo>(() => {
    if (typeof window === 'undefined') {
      return {
        width: 1024,
        height: 768,
        orientation: 'landscape',
        isMobile: false,
        isTablet: false,
        isDesktop: true,
        isTouch: false,
        safeAreaInsets: { top: 0, right: 0, bottom: 0, left: 0 },
        breakpoint: 'lg'
      };
    }

    return getViewportInfo();
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateViewport = () => {
      setViewport(getViewportInfo());
    };

    // リサイズイベント
    window.addEventListener('resize', updateViewport);
    
    // 向き変更イベント
    window.addEventListener('orientationchange', () => {
      // 向き変更後に少し遅延してサイズを取得
      setTimeout(updateViewport, 100);
    });

    // 初期化
    updateViewport();

    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
    };
  }, []);

  return viewport;
};

/**
 * 現在のビューポート情報を取得
 */
function getViewportInfo(): ViewportInfo {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const orientation = width > height ? 'landscape' : 'portrait';

  // ブレークポイントの判定
  let breakpoint: ViewportInfo['breakpoint'] = 'xs';
  if (width >= 1536) breakpoint = '2xl';
  else if (width >= 1280) breakpoint = 'xl';
  else if (width >= 1024) breakpoint = 'lg';
  else if (width >= 768) breakpoint = 'md';
  else if (width >= 640) breakpoint = 'sm';

  // デバイスタイプの判定
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  // タッチデバイスの判定
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  // セーフエリアの取得
  const safeAreaInsets = getSafeAreaInsets();

  return {
    width,
    height,
    orientation,
    isMobile,
    isTablet,
    isDesktop,
    isTouch,
    safeAreaInsets,
    breakpoint
  };
}

/**
 * セーフエリアのインセット値を取得
 */
function getSafeAreaInsets() {
  const computedStyle = getComputedStyle(document.documentElement);
  
  const getValue = (property: string): number => {
    const value = computedStyle.getPropertyValue(property);
    return parseInt(value.replace('px', '')) || 0;
  };

  return {
    top: getValue('env(safe-area-inset-top)') || getValue('constant(safe-area-inset-top)'),
    right: getValue('env(safe-area-inset-right)') || getValue('constant(safe-area-inset-right)'),
    bottom: getValue('env(safe-area-inset-bottom)') || getValue('constant(safe-area-inset-bottom)'),
    left: getValue('env(safe-area-inset-left)') || getValue('constant(safe-area-inset-left)')
  };
}

/**
 * メディアクエリマッチングフック
 */
export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia(query);
    const handler = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    mediaQuery.addEventListener('change', handler);
    setMatches(mediaQuery.matches);

    return () => {
      mediaQuery.removeEventListener('change', handler);
    };
  }, [query]);

  return matches;
};

/**
 * 向き変更検出フック
 */
export const useOrientation = () => {
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(() => {
    if (typeof window === 'undefined') return 'landscape';
    return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateOrientation = () => {
      setOrientation(window.innerWidth > window.innerHeight ? 'landscape' : 'portrait');
    };

    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', () => {
      setTimeout(updateOrientation, 100);
    });

    return () => {
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
    };
  }, []);

  return orientation;
};

/**
 * レスポンシブ値フック
 * ブレークポイントに応じて異なる値を返す
 */
export const useResponsiveValue = <T>(values: {
  xs?: T;
  sm?: T;
  md?: T;
  lg?: T;
  xl?: T;
  '2xl'?: T;
}): T | undefined => {
  const { breakpoint } = useViewport();

  // 現在のブレークポイント以下で定義されている最大の値を返す
  const breakpoints = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
  const currentIndex = breakpoints.indexOf(breakpoint);

  for (let i = currentIndex; i >= 0; i--) {
    const bp = breakpoints[i];
    if (values[bp] !== undefined) {
      return values[bp];
    }
  }

  return undefined;
};