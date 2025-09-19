/**
 * テーマプロバイダーコンポーネント
 * テーマシステムの初期化とコンテキスト提供
 * 要件: 3.3
 */

'use client';

import React from 'react';
import { initializeThemeStore } from '../../lib/theme-store';

interface ThemeProviderProps {
  children: React.ReactNode;
}

/**
 * テーマプロバイダー
 * アプリケーション全体でテーマ機能を有効にする
 */
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  React.useEffect(() => {
    // テーマストアを初期化
    const cleanup = initializeThemeStore();
    
    // クリーンアップ関数を返す
    return cleanup;
  }, []);

  return <>{children}</>;
};