/**
 * アクセシビリティプロバイダーコンポーネント
 * 要件: 6.2, 6.3 - アクセシビリティ機能の強化
 */

'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useFocusVisible, useSkipLinks } from '../../hooks/useFocusManagement';
import { liveRegionManager } from '../../lib/accessibility-utils';

interface AccessibilityContextType {
  announceMessage: (message: string, priority?: 'polite' | 'assertive') => void;
  isHighContrast: boolean;
  isReducedMotion: boolean;
  fontSize: 'small' | 'medium' | 'large';
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
};

interface AccessibilityProviderProps {
  children: React.ReactNode;
}

/**
 * アクセシビリティ機能を提供するプロバイダー
 */
export const AccessibilityProvider: React.FC<AccessibilityProviderProps> = ({ children }) => {
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>('medium');

  // フォーカス可視性の管理
  useFocusVisible();

  // スキップリンクの設定
  useSkipLinks([
    { href: '#main-content', label: 'メインコンテンツにスキップ' },
    { href: '#navigation', label: 'ナビゲーションにスキップ' },
    { href: '#search', label: '検索にスキップ' }
  ]);

  // メディアクエリの監視
  useEffect(() => {
    // 高コントラストモードの検出
    const highContrastQuery = window.matchMedia('(prefers-contrast: high)');
    const handleHighContrastChange = (e: MediaQueryListEvent) => {
      setIsHighContrast(e.matches);
    };
    
    setIsHighContrast(highContrastQuery.matches);
    highContrastQuery.addEventListener('change', handleHighContrastChange);

    // モーション設定の検出
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      setIsReducedMotion(e.matches);
    };
    
    setIsReducedMotion(reducedMotionQuery.matches);
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);

    return () => {
      highContrastQuery.removeEventListener('change', handleHighContrastChange);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
    };
  }, []);

  // フォントサイズの適用
  useEffect(() => {
    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px'
    };
    
    document.documentElement.style.fontSize = fontSizeMap[fontSize];
  }, [fontSize]);

  // 高コントラストモードの適用
  useEffect(() => {
    if (isHighContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [isHighContrast]);

  // モーション設定の適用
  useEffect(() => {
    if (isReducedMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [isReducedMotion]);

  // ライブリージョンの初期化
  useEffect(() => {
    // デフォルトのライブリージョンを作成
    liveRegionManager.createRegion('announcements', 'polite');
    liveRegionManager.createRegion('urgent', 'assertive');

    return () => {
      liveRegionManager.destroyAll();
    };
  }, []);

  const announceMessage = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const regionId = priority === 'assertive' ? 'urgent' : 'announcements';
    liveRegionManager.announce(message, regionId, priority);
  };

  const contextValue: AccessibilityContextType = {
    announceMessage,
    isHighContrast,
    isReducedMotion,
    fontSize,
    setFontSize
  };

  return (
    <AccessibilityContext.Provider value={contextValue}>
      {children}
    </AccessibilityContext.Provider>
  );
};

/**
 * アクセシビリティ設定パネル
 */
export const AccessibilitySettings: React.FC = () => {
  const { fontSize, setFontSize, isHighContrast, isReducedMotion } = useAccessibility();

  return (
    <div className="accessibility-settings p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">アクセシビリティ設定</h3>
      
      {/* フォントサイズ設定 */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          フォントサイズ
        </label>
        <div className="flex gap-2">
          {(['small', 'medium', 'large'] as const).map((size) => (
            <button
              key={size}
              onClick={() => setFontSize(size)}
              className={`px-3 py-2 text-sm border rounded ${
                fontSize === size
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
              aria-pressed={fontSize === size}
            >
              {size === 'small' ? '小' : size === 'medium' ? '中' : '大'}
            </button>
          ))}
        </div>
      </div>

      {/* システム設定の表示 */}
      <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isHighContrast ? 'bg-green-500' : 'bg-gray-300'}`} />
          高コントラストモード: {isHighContrast ? '有効' : '無効'}
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isReducedMotion ? 'bg-green-500' : 'bg-gray-300'}`} />
          モーション軽減: {isReducedMotion ? '有効' : '無効'}
        </div>
      </div>
    </div>
  );
};