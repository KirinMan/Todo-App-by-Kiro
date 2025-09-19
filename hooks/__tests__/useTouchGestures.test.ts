/**
 * useTouchGestures フックのユニットテスト
 * 要件: 3.4 - タッチジェスチャー対応（スワイプ削除等）
 */

import { renderHook, act } from '@testing-library/react';
import { useTouchGestures, useSwipeToDelete, usePullToRefresh } from '../useTouchGestures';

// タッチイベントのモック作成ヘルパー
const createTouchEvent = (
  type: string,
  touches: Array<{ clientX: number; clientY: number }> = []
): TouchEvent => {
  const event = new Event(type) as TouchEvent;
  Object.defineProperty(event, 'touches', {
    value: touches.map(touch => ({ ...touch })),
    writable: false,
  });
  Object.defineProperty(event, 'changedTouches', {
    value: touches.map(touch => ({ ...touch })),
    writable: false,
  });
  return event;
};

describe('useTouchGestures', () => {
  let mockElement: HTMLElement;
  const mockOnSwipeLeft = jest.fn();
  const mockOnSwipeRight = jest.fn();
  const mockOnTap = jest.fn();
  const mockOnLongPress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    mockElement = document.createElement('div');
    document.body.appendChild(mockElement);
  });

  afterEach(() => {
    jest.useRealTimers();
    document.body.removeChild(mockElement);
  });

  it('初期状態が正しく設定される', () => {
    const { result } = renderHook(() =>
      useTouchGestures({
        onSwipeLeft: mockOnSwipeLeft,
        onTap: mockOnTap,
      })
    );

    expect(result.current.gestureState.isPressed).toBe(false);
    expect(result.current.gestureState.isSwiping).toBe(false);
    expect(result.current.gestureState.swipeDirection).toBeNull();
    expect(result.current.gestureState.swipeDistance).toBe(0);
  });

  it('左スワイプを検出する', () => {
    const { result } = renderHook(() =>
      useTouchGestures({
        onSwipeLeft: mockOnSwipeLeft,
        swipeThreshold: 50,
      })
    );

    // ref を設定
    act(() => {
      result.current.ref.current = mockElement;
    });

    // タッチ開始
    const touchStart = createTouchEvent('touchstart', [{ clientX: 100, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchStart);
    });

    expect(result.current.gestureState.isPressed).toBe(true);

    // 左にスワイプ
    const touchMove = createTouchEvent('touchmove', [{ clientX: 40, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchMove);
    });

    expect(result.current.gestureState.isSwiping).toBe(true);
    expect(result.current.gestureState.swipeDirection).toBe('left');

    // タッチ終了
    const touchEnd = createTouchEvent('touchend', [{ clientX: 40, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchEnd);
    });

    expect(mockOnSwipeLeft).toHaveBeenCalled();
  });

  it('右スワイプを検出する', () => {
    const { result } = renderHook(() =>
      useTouchGestures({
        onSwipeRight: mockOnSwipeRight,
        swipeThreshold: 50,
      })
    );

    act(() => {
      result.current.ref.current = mockElement;
    });

    // タッチ開始
    const touchStart = createTouchEvent('touchstart', [{ clientX: 100, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchStart);
    });

    // 右にスワイプ
    const touchMove = createTouchEvent('touchmove', [{ clientX: 160, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchMove);
    });

    // タッチ終了
    const touchEnd = createTouchEvent('touchend', [{ clientX: 160, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchEnd);
    });

    expect(mockOnSwipeRight).toHaveBeenCalled();
  });

  it('タップを検出する', () => {
    const { result } = renderHook(() =>
      useTouchGestures({
        onTap: mockOnTap,
      })
    );

    act(() => {
      result.current.ref.current = mockElement;
    });

    // タッチ開始
    const touchStart = createTouchEvent('touchstart', [{ clientX: 100, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchStart);
    });

    // すぐにタッチ終了（移動なし）
    const touchEnd = createTouchEvent('touchend', [{ clientX: 100, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchEnd);
    });

    expect(mockOnTap).toHaveBeenCalled();
  });

  it('長押しを検出する', () => {
    const { result } = renderHook(() =>
      useTouchGestures({
        onLongPress: mockOnLongPress,
        longPressDelay: 500,
      })
    );

    act(() => {
      result.current.ref.current = mockElement;
    });

    // タッチ開始
    const touchStart = createTouchEvent('touchstart', [{ clientX: 100, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchStart);
    });

    // 長押し時間経過
    act(() => {
      jest.advanceTimersByTime(500);
    });

    expect(mockOnLongPress).toHaveBeenCalled();
  });

  it('移動時に長押しタイマーがクリアされる', () => {
    const { result } = renderHook(() =>
      useTouchGestures({
        onLongPress: mockOnLongPress,
        longPressDelay: 500,
      })
    );

    act(() => {
      result.current.ref.current = mockElement;
    });

    // タッチ開始
    const touchStart = createTouchEvent('touchstart', [{ clientX: 100, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchStart);
    });

    // 移動
    const touchMove = createTouchEvent('touchmove', [{ clientX: 120, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchMove);
    });

    // 長押し時間経過
    act(() => {
      jest.advanceTimersByTime(500);
    });

    expect(mockOnLongPress).not.toHaveBeenCalled();
  });

  it('スワイプ閾値未満では反応しない', () => {
    const { result } = renderHook(() =>
      useTouchGestures({
        onSwipeLeft: mockOnSwipeLeft,
        swipeThreshold: 50,
      })
    );

    act(() => {
      result.current.ref.current = mockElement;
    });

    // タッチ開始
    const touchStart = createTouchEvent('touchstart', [{ clientX: 100, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchStart);
    });

    // 短い移動
    const touchEnd = createTouchEvent('touchend', [{ clientX: 80, clientY: 100 }]);
    act(() => {
      mockElement.dispatchEvent(touchEnd);
    });

    expect(mockOnSwipeLeft).not.toHaveBeenCalled();
  });
});

describe('useSwipeToDelete', () => {
  let mockElement: HTMLElement;
  const mockOnDelete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockElement = document.createElement('div');
    document.body.appendChild(mockElement);
  });

  afterEach(() => {
    document.body.removeChild(mockElement);
  });

  it('初期状態が正しく設定される', () => {
    const { result } = renderHook(() => useSwipeToDelete(mockOnDelete));

    expect(result.current.isRevealed).toBe(false);
    expect(result.current.swipeOffset).toBe(0);
  });

  it('左スワイプで削除ボタンが表示される', () => {
    const { result } = renderHook(() => useSwipeToDelete(mockOnDelete, 100));

    act(() => {
      result.current.ref.current = mockElement;
    });

    // 左スワイプをシミュレート
    const touchStart = createTouchEvent('touchstart', [{ clientX: 200, clientY: 100 }]);
    const touchEnd = createTouchEvent('touchend', [{ clientX: 50, clientY: 100 }]);

    act(() => {
      mockElement.dispatchEvent(touchStart);
      mockElement.dispatchEvent(touchEnd);
    });

    expect(result.current.isRevealed).toBe(true);
  });

  it('削除ボタンが表示された状態で右スワイプすると隠れる', () => {
    const { result } = renderHook(() => useSwipeToDelete(mockOnDelete, 100));

    act(() => {
      result.current.ref.current = mockElement;
    });

    // まず左スワイプで表示
    const touchStart1 = createTouchEvent('touchstart', [{ clientX: 200, clientY: 100 }]);
    const touchEnd1 = createTouchEvent('touchend', [{ clientX: 50, clientY: 100 }]);

    act(() => {
      mockElement.dispatchEvent(touchStart1);
      mockElement.dispatchEvent(touchEnd1);
    });

    expect(result.current.isRevealed).toBe(true);

    // 右スワイプで隠す
    const touchStart2 = createTouchEvent('touchstart', [{ clientX: 50, clientY: 100 }]);
    const touchEnd2 = createTouchEvent('touchend', [{ clientX: 200, clientY: 100 }]);

    act(() => {
      mockElement.dispatchEvent(touchStart2);
      mockElement.dispatchEvent(touchEnd2);
    });

    expect(result.current.isRevealed).toBe(false);
  });

  it('削除ハンドラーが正しく動作する', () => {
    const { result } = renderHook(() => useSwipeToDelete(mockOnDelete));

    act(() => {
      result.current.onDelete();
    });

    expect(mockOnDelete).toHaveBeenCalled();
    expect(result.current.isRevealed).toBe(false);
    expect(result.current.swipeOffset).toBe(0);
  });

  it('キャンセルハンドラーが正しく動作する', () => {
    const { result } = renderHook(() => useSwipeToDelete(mockOnDelete));

    // 表示状態にする
    act(() => {
      result.current.ref.current = mockElement;
    });

    const touchStart = createTouchEvent('touchstart', [{ clientX: 200, clientY: 100 }]);
    const touchEnd = createTouchEvent('touchend', [{ clientX: 50, clientY: 100 }]);

    act(() => {
      mockElement.dispatchEvent(touchStart);
      mockElement.dispatchEvent(touchEnd);
    });

    expect(result.current.isRevealed).toBe(true);

    // キャンセル
    act(() => {
      result.current.onCancel();
    });

    expect(result.current.isRevealed).toBe(false);
    expect(result.current.swipeOffset).toBe(0);
  });
});

describe('usePullToRefresh', () => {
  let mockElement: HTMLElement;
  const mockOnRefresh = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockOnRefresh.mockResolvedValue(undefined);
    mockElement = document.createElement('div');
    document.body.appendChild(mockElement);
  });

  afterEach(() => {
    document.body.removeChild(mockElement);
  });

  it('初期状態が正しく設定される', () => {
    const { result } = renderHook(() => usePullToRefresh(mockOnRefresh));

    expect(result.current.isRefreshing).toBe(false);
    expect(result.current.pullDistance).toBe(0);
    expect(result.current.isPulling).toBe(false);
    expect(result.current.canRefresh).toBe(false);
  });

  it('下スワイプでリフレッシュが実行される', async () => {
    const { result } = renderHook(() => usePullToRefresh(mockOnRefresh, 80));

    act(() => {
      result.current.ref.current = mockElement;
    });

    // 下スワイプをシミュレート
    const touchStart = createTouchEvent('touchstart', [{ clientX: 100, clientY: 50 }]);
    const touchEnd = createTouchEvent('touchend', [{ clientX: 100, clientY: 200 }]);

    await act(async () => {
      mockElement.dispatchEvent(touchStart);
      mockElement.dispatchEvent(touchEnd);
    });

    expect(mockOnRefresh).toHaveBeenCalled();
  });

  it('閾値未満では リフレッシュが実行されない', async () => {
    const { result } = renderHook(() => usePullToRefresh(mockOnRefresh, 100));

    act(() => {
      result.current.ref.current = mockElement;
    });

    // 短い下スワイプ
    const touchStart = createTouchEvent('touchstart', [{ clientX: 100, clientY: 50 }]);
    const touchEnd = createTouchEvent('touchend', [{ clientX: 100, clientY: 100 }]);

    await act(async () => {
      mockElement.dispatchEvent(touchStart);
      mockElement.dispatchEvent(touchEnd);
    });

    expect(mockOnRefresh).not.toHaveBeenCalled();
  });
});