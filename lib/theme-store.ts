/**
 * テーマ管理用のZustandストア
 * ダークモード/ライトモードの切り替え、永続化、システム設定対応
 * 要件: 3.3
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Theme, ThemeStore } from './types';

// システムのダークモード設定を検出
const getSystemTheme = (): 'light' | 'dark' => {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

// テーマを解決（systemの場合は実際のテーマを返す）
const resolveTheme = (theme: Theme): 'light' | 'dark' => {
  if (theme === 'system') {
    return getSystemTheme();
  }
  return theme;
};

// DOMにテーマクラスを適用
const applyThemeToDOM = (resolvedTheme: 'light' | 'dark') => {
  if (typeof document === 'undefined') return;
  
  const root = document.documentElement;
  
  // 既存のテーマクラスを削除
  root.classList.remove('light', 'dark');
  
  // 新しいテーマクラスを追加
  root.classList.add(resolvedTheme);
  
  // CSS変数を更新（アニメーション用）
  root.style.setProperty('--theme-transition', 'background-color 0.3s ease, color 0.3s ease');
};

/**
 * テーマ管理ストア
 */
export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'system',
      resolvedTheme: 'light',

      setTheme: (theme: Theme) => {
        const resolvedTheme = resolveTheme(theme);
        
        set({ theme, resolvedTheme });
        applyThemeToDOM(resolvedTheme);
      },

      toggleTheme: () => {
        const { theme, resolvedTheme } = get();
        
        // systemモードの場合は、現在の解決されたテーマの逆に切り替え
        if (theme === 'system') {
          const newTheme = resolvedTheme === 'light' ? 'dark' : 'light';
          get().setTheme(newTheme);
        } else {
          // light/darkモードの場合は逆に切り替え
          const newTheme = theme === 'light' ? 'dark' : 'light';
          get().setTheme(newTheme);
        }
      },
    }),
    {
      name: 'theme-store',
      partialize: (state) => ({ theme: state.theme }),
    }
  )
);

/**
 * テーマストアの初期化
 * システム設定の監視とテーマの適用
 */
export const initializeThemeStore = () => {
  if (typeof window === 'undefined') return;

  const store = useThemeStore.getState();
  
  // 初期テーマを適用
  const initialResolvedTheme = resolveTheme(store.theme);
  useThemeStore.setState({ resolvedTheme: initialResolvedTheme });
  applyThemeToDOM(initialResolvedTheme);

  // システムテーマ変更の監視
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  
  const handleSystemThemeChange = (e: MediaQueryListEvent) => {
    const currentState = useThemeStore.getState();
    
    // systemモードの場合のみ更新
    if (currentState.theme === 'system') {
      const newResolvedTheme = e.matches ? 'dark' : 'light';
      useThemeStore.setState({ resolvedTheme: newResolvedTheme });
      applyThemeToDOM(newResolvedTheme);
    }
  };

  // イベントリスナーを追加
  mediaQuery.addEventListener('change', handleSystemThemeChange);

  // クリーンアップ関数を返す
  return () => {
    mediaQuery.removeEventListener('change', handleSystemThemeChange);
  };
};

/**
 * テーマ切り替えアニメーション用のヘルパー
 */
export const animateThemeTransition = () => {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  
  // アニメーションクラスを追加
  root.classList.add('theme-transitioning');
  
  // アニメーション完了後にクラスを削除
  setTimeout(() => {
    root.classList.remove('theme-transitioning');
  }, 300);
};