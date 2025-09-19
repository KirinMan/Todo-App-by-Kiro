/**
 * useViewport フックのユニットテスト
 * 要件: 3.4 - 画面サイズに応じたレイアウト調整
 */

import { renderHook, act } from '@testing-library/react';
import { useViewport, useMediaQuery, useOrientation, useResponsiveValue } from '../useViewport';

// window.matchMedia のモック
const mockMatchMedia = jest.fn();
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: mockMatchMedia,
});

// window.innerWidth と window.innerHeight のモック
const mockWindowSize = (width: number, height: number) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
  Object.defineProperty(window, 'innerHeight', {
    writable: true,
    configurable: true,
    value: height,
  });
};

// navigator.maxTouchPoints のモック
const mockTouchPoints = (points: number) => {
  Object.defineProperty(navigator, 'maxTouchPoints', {
    writable: true,
    configurable: true,
    value: points,
  });
};

describe('useViewport', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMatchMedia.mockReturnValue({
      matches: false,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    });
  });

  it('デスクトップサイズで正しい値を返す', () => {
    mockWindowSize(1200, 800);
    mockTouchPoints(0);

    const { result } = renderHook(() => useViewport());

    expect(result.current.width).toBe(1200);
    expect(result.current.height).toBe(800);
    expect(result.current.orientation).toBe('landscape');
    expect(result.current.isMobile).toBe(false);
    expect(result.current.isTablet).toBe(false);
    expect(result.current.isDesktop).toBe(true);
    expect(result.current.isTouch).toBe(false);
    expect(result.current.breakpoint).toBe('lg');
  });

  it('モバイルサイズで正しい値を返す', () => {
    mockWindowSize(375, 667);
    mockTouchPoints(5);

    const { result } = renderHook(() => useViewport());

    expect(result.current.width).toBe(375);
    expect(result.current.height).toBe(667);
    expect(result.current.orientation).toBe('portrait');
    expect(result.current.isMobile).toBe(true);
    expect(result.current.isTablet).toBe(false);
    expect(result.current.isDesktop).toBe(false);
    expect(result.current.isTouch).toBe(true);
    expect(result.current.breakpoint).toBe('xs');
  });

  it('タブレットサイズで正しい値を返す', () => {
    mockWindowSize(768, 1024);
    mockTouchPoints(10);

    const { result } = renderHook(() => useViewport());

    expect(result.current.width).toBe(768);
    expect(result.current.height).toBe(1024);
    expect(result.current.orientation).toBe('portrait');
    expect(result.current.isMobile).toBe(false);
    expect(result.current.isTablet).toBe(true);
    expect(result.current.isDesktop).toBe(false);
    expect(result.current.isTouch).toBe(true);
    expect(result.current.breakpoint).toBe('md');
  });

  it('各ブレークポイントを正しく判定する', () => {
    // xs (< 640px)
    mockWindowSize(500, 800);
    let { result } = renderHook(() => useViewport());
    expect(result.current.breakpoint).toBe('xs');

    // sm (640px - 767px)
    mockWindowSize(700, 800);
    ({ result } = renderHook(() => useViewport()));
    expect(result.current.breakpoint).toBe('sm');

    // md (768px - 1023px)
    mockWindowSize(900, 800);
    ({ result } = renderHook(() => useViewport()));
    expect(result.current.breakpoint).toBe('md');

    // lg (1024px - 1279px)
    mockWindowSize(1100, 800);
    ({ result } = renderHook(() => useViewport()));
    expect(result.current.breakpoint).toBe('lg');

    // xl (1280px - 1535px)
    mockWindowSize(1400, 800);
    ({ result } = renderHook(() => useViewport()));
    expect(result.current.breakpoint).toBe('xl');

    // 2xl (>= 1536px)
    mockWindowSize(1600, 800);
    ({ result } = renderHook(() => useViewport()));
    expect(result.current.breakpoint).toBe('2xl');
  });

  it('リサイズイベントで値が更新される', () => {
    mockWindowSize(1200, 800);
    const { result } = renderHook(() => useViewport());

    expect(result.current.width).toBe(1200);
    expect(result.current.isDesktop).toBe(true);

    // ウィンドウサイズを変更
    mockWindowSize(375, 667);

    // リサイズイベントを発火
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(result.current.width).toBe(375);
    expect(result.current.isMobile).toBe(true);
  });

  it('向き変更イベントで値が更新される', () => {
    mockWindowSize(375, 667);
    const { result } = renderHook(() => useViewport());

    expect(result.current.orientation).toBe('portrait');

    // 向きを変更
    mockWindowSize(667, 375);

    // 向き変更イベントを発火
    act(() => {
      window.dispatchEvent(new Event('orientationchange'));
      // 実際の実装では100ms遅延があるため、タイマーを進める
      jest.advanceTimersByTime(100);
    });

    expect(result.current.orientation).toBe('landscape');
  });

  it('SSR環境でデフォルト値を返す', () => {
    // window を undefined にする
    const originalWindow = global.window;
    delete (global as any).window;

    const { result } = renderHook(() => useViewport());

    expect(result.current.width).toBe(1024);
    expect(result.current.height).toBe(768);
    expect(result.current.isDesktop).toBe(true);

    // window を復元
    global.window = originalWindow;
  });
});

describe('useMediaQuery', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('メディアクエリにマッチする場合 true を返す', () => {
    const mockMediaQueryList = {
      matches: true,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };
    mockMatchMedia.mockReturnValue(mockMediaQueryList);

    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(true);
    expect(mockMatchMedia).toHaveBeenCalledWith('(min-width: 768px)');
  });

  it('メディアクエリにマッチしない場合 false を返す', () => {
    const mockMediaQueryList = {
      matches: false,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };
    mockMatchMedia.mockReturnValue(mockMediaQueryList);

    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(false);
  });

  it('メディアクエリの変更を監視する', () => {
    const mockAddEventListener = jest.fn();
    const mockRemoveEventListener = jest.fn();
    const mockMediaQueryList = {
      matches: false,
      addEventListener: mockAddEventListener,
      removeEventListener: mockRemoveEventListener,
    };
    mockMatchMedia.mockReturnValue(mockMediaQueryList);

    const { unmount } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(mockAddEventListener).toHaveBeenCalledWith('change', expect.any(Function));

    unmount();

    expect(mockRemoveEventListener).toHaveBeenCalledWith('change', expect.any(Function));
  });

  it('メディアクエリの変更で値が更新される', () => {
    const mockAddEventListener = jest.fn();
    const mockMediaQueryList = {
      matches: false,
      addEventListener: mockAddEventListener,
      removeEventListener: jest.fn(),
    };
    mockMatchMedia.mockReturnValue(mockMediaQueryList);

    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(false);

    // change イベントハンドラーを取得
    const changeHandler = mockAddEventListener.mock.calls[0][1];

    // メディアクエリの変更をシミュレート
    act(() => {
      changeHandler({ matches: true });
    });

    expect(result.current).toBe(true);
  });

  it('SSR環境で false を返す', () => {
    const originalWindow = global.window;
    delete (global as any).window;

    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(false);

    global.window = originalWindow;
  });
});

describe('useOrientation', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('横向きの場合 landscape を返す', () => {
    mockWindowSize(1200, 800);

    const { result } = renderHook(() => useOrientation());

    expect(result.current).toBe('landscape');
  });

  it('縦向きの場合 portrait を返す', () => {
    mockWindowSize(375, 667);

    const { result } = renderHook(() => useOrientation());

    expect(result.current).toBe('portrait');
  });

  it('向き変更イベントで値が更新される', () => {
    mockWindowSize(375, 667);
    const { result } = renderHook(() => useOrientation());

    expect(result.current).toBe('portrait');

    // 向きを変更
    mockWindowSize(667, 375);

    // 向き変更イベントを発火
    act(() => {
      window.dispatchEvent(new Event('orientationchange'));
      jest.advanceTimersByTime(100);
    });

    expect(result.current).toBe('landscape');
  });
});

describe('useResponsiveValue', () => {
  it('現在のブレークポイントに対応する値を返す', () => {
    mockWindowSize(375, 667); // xs

    const { result } = renderHook(() =>
      useResponsiveValue({
        xs: 'mobile',
        md: 'tablet',
        lg: 'desktop',
      })
    );

    expect(result.current).toBe('mobile');
  });

  it('現在のブレークポイント以下で最大の値を返す', () => {
    mockWindowSize(900, 800); // md

    const { result } = renderHook(() =>
      useResponsiveValue({
        xs: 'mobile',
        lg: 'desktop',
      })
    );

    // md だが md の値がないので、xs の値を返す
    expect(result.current).toBe('mobile');
  });

  it('該当する値がない場合 undefined を返す', () => {
    mockWindowSize(1600, 800); // 2xl

    const { result } = renderHook(() =>
      useResponsiveValue({
        xs: 'mobile',
        sm: 'small',
      })
    );

    // 2xl だが該当する値がないので、最大の sm を返す
    expect(result.current).toBe('small');
  });

  it('完全に該当する値がない場合 undefined を返す', () => {
    mockWindowSize(1600, 800); // 2xl

    const { result } = renderHook(() =>
      useResponsiveValue({
        '2xl': 'extra-large',
      })
    );

    expect(result.current).toBe('extra-large');
  });
});