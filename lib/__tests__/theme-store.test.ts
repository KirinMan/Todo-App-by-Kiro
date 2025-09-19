/**
 * テーマストアのユニットテスト
 * 要件: 3.3
 */

import { renderHook, act } from '@testing-library/react';
import { useThemeStore, initializeThemeStore } from '../theme-store';

// モックDOM環境
const mockMatchMedia = (matches: boolean) => ({
  matches,
  media: '(prefers-color-scheme: dark)',
  onchange: null,
  addListener: jest.fn(),
  removeListener: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
});

// グローバルモック
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query) => mockMatchMedia(false)),
});

// documentのモック
Object.defineProperty(document, 'documentElement', {
  writable: true,
  value: {
    classList: {
      add: jest.fn(),
      remove: jest.fn(),
    },
    style: {
      setProperty: jest.fn(),
    },
  },
});

describe('useThemeStore', () => {
  beforeEach(() => {
    // ストアをリセット
    useThemeStore.setState({
      theme: 'system',
      resolvedTheme: 'light',
    });
    
    // モックをクリア
    jest.clearAllMocks();
  });

  describe('初期状態', () => {
    it('デフォルトでsystemテーマが設定されている', () => {
      const { result } = renderHook(() => useThemeStore());
      
      expect(result.current.theme).toBe('system');
      expect(result.current.resolvedTheme).toBe('light');
    });
  });

  describe('setTheme', () => {
    it('lightテーマを設定できる', () => {
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.setTheme('light');
      });
      
      expect(result.current.theme).toBe('light');
      expect(result.current.resolvedTheme).toBe('light');
    });

    it('darkテーマを設定できる', () => {
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.setTheme('dark');
      });
      
      expect(result.current.theme).toBe('dark');
      expect(result.current.resolvedTheme).toBe('dark');
    });

    it('systemテーマを設定できる', () => {
      // ダークモードのシステム設定をモック
      window.matchMedia = jest.fn().mockImplementation(() => mockMatchMedia(true));
      
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.setTheme('system');
      });
      
      expect(result.current.theme).toBe('system');
      // システム設定がダークの場合
      expect(result.current.resolvedTheme).toBe('dark');
    });
  });

  describe('toggleTheme', () => {
    it('lightからdarkに切り替えられる', () => {
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.setTheme('light');
      });
      
      act(() => {
        result.current.toggleTheme();
      });
      
      expect(result.current.theme).toBe('dark');
      expect(result.current.resolvedTheme).toBe('dark');
    });

    it('darkからlightに切り替えられる', () => {
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.setTheme('dark');
      });
      
      act(() => {
        result.current.toggleTheme();
      });
      
      expect(result.current.theme).toBe('light');
      expect(result.current.resolvedTheme).toBe('light');
    });

    it('systemモードから適切なテーマに切り替えられる', () => {
      // ライトモードのシステム設定をモック
      window.matchMedia = jest.fn().mockImplementation(() => mockMatchMedia(false));
      
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.setTheme('system');
      });
      
      // systemモード（ライト）からダークに切り替え
      act(() => {
        result.current.toggleTheme();
      });
      
      expect(result.current.theme).toBe('dark');
      expect(result.current.resolvedTheme).toBe('dark');
    });
  });

  describe('DOM操作', () => {
    it('テーマ設定時にDOMクラスが更新される', () => {
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.setTheme('dark');
      });
      
      expect(document.documentElement.classList.remove).toHaveBeenCalledWith('light', 'dark');
      expect(document.documentElement.classList.add).toHaveBeenCalledWith('dark');
    });

    it('テーマ切り替え時にCSS変数が設定される', () => {
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.setTheme('light');
      });
      
      expect(document.documentElement.style.setProperty).toHaveBeenCalledWith(
        '--theme-transition',
        'background-color 0.3s ease, color 0.3s ease'
      );
    });
  });
});

describe('initializeThemeStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('初期化時にテーマが適用される', () => {
    // ライトモードのシステム設定をモック
    window.matchMedia = jest.fn().mockImplementation(() => mockMatchMedia(false));
    
    initializeThemeStore();
    
    expect(document.documentElement.classList.remove).toHaveBeenCalledWith('light', 'dark');
    expect(document.documentElement.classList.add).toHaveBeenCalledWith('light');
  });

  it('システムテーマ変更のイベントリスナーが設定される', () => {
    const mockMediaQuery = {
      ...mockMatchMedia(false),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };
    
    window.matchMedia = jest.fn().mockReturnValue(mockMediaQuery);
    
    const cleanup = initializeThemeStore();
    
    expect(mockMediaQuery.addEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    
    // クリーンアップ関数の実行
    if (cleanup) {
      cleanup();
      expect(mockMediaQuery.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    }
  });
});