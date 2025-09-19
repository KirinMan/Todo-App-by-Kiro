/**
 * タッチジェスチャーフック
 * スワイプ削除などのタッチジェスチャーをサポート
 * 要件: 3.4 - タッチジェスチャー対応（スワイプ削除等）
 */

import { useRef, useCallback, useState, useEffect } from 'react';

export interface TouchGestureOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onTap?: () => void;
  onLongPress?: () => void;
  swipeThreshold?: number;
  longPressDelay?: number;
  preventScroll?: boolean;
}

export interface TouchGestureState {
  isPressed: boolean;
  isSwiping: boolean;
  swipeDirection: 'left' | 'right' | 'up' | 'down' | null;
  swipeDistance: number;
}

/**
 * タッチジェスチャーフック
 */
export const useTouchGestures = (options: TouchGestureOptions = {}) => {
  const {
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    onTap,
    onLongPress,
    swipeThreshold = 50,
    longPressDelay = 500,
    preventScroll = false,
  } = options;

  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const elementRef = useRef<HTMLElement | null>(null);

  const [gestureState, setGestureState] = useState<TouchGestureState>({
    isPressed: false,
    isSwiping: false,
    swipeDirection: null,
    swipeDistance: 0,
  });

  // 長押しタイマーをクリア
  const clearLongPressTimer = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  // タッチ開始
  const handleTouchStart = useCallback((event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;

    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };

    setGestureState(prev => ({
      ...prev,
      isPressed: true,
      isSwiping: false,
      swipeDirection: null,
      swipeDistance: 0,
    }));

    // 長押しタイマーを開始
    if (onLongPress) {
      longPressTimerRef.current = setTimeout(() => {
        onLongPress();
        clearLongPressTimer();
      }, longPressDelay);
    }

    if (preventScroll) {
      event.preventDefault();
    }
  }, [onLongPress, longPressDelay, preventScroll, clearLongPressTimer]);

  // タッチ移動
  const handleTouchMove = useCallback((event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch || !touchStartRef.current) return;

    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    // 移動が検出されたら長押しタイマーをクリア
    if (distance > 10) {
      clearLongPressTimer();
    }

    // スワイプ方向を判定
    let direction: 'left' | 'right' | 'up' | 'down' | null = null;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // 水平方向のスワイプ
      direction = deltaX > 0 ? 'right' : 'left';
    } else {
      // 垂直方向のスワイプ
      direction = deltaY > 0 ? 'down' : 'up';
    }

    setGestureState(prev => ({
      ...prev,
      isSwiping: distance > 10,
      swipeDirection: direction,
      swipeDistance: distance,
    }));

    if (preventScroll && distance > 10) {
      event.preventDefault();
    }
  }, [clearLongPressTimer, preventScroll]);

  // タッチ終了
  const handleTouchEnd = useCallback((event: TouchEvent) => {
    clearLongPressTimer();

    if (!touchStartRef.current) return;

    const touch = event.changedTouches[0];
    if (!touch) return;

    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const duration = Date.now() - touchStartRef.current.time;

    // タップの判定
    if (distance < 10 && duration < 300 && onTap) {
      onTap();
    }

    // スワイプの判定
    if (distance > swipeThreshold) {
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // 水平方向のスワイプ
        if (deltaX > 0 && onSwipeRight) {
          onSwipeRight();
        } else if (deltaX < 0 && onSwipeLeft) {
          onSwipeLeft();
        }
      } else {
        // 垂直方向のスワイプ
        if (deltaY > 0 && onSwipeDown) {
          onSwipeDown();
        } else if (deltaY < 0 && onSwipeUp) {
          onSwipeUp();
        }
      }
    }

    // 状態をリセット
    setGestureState({
      isPressed: false,
      isSwiping: false,
      swipeDirection: null,
      swipeDistance: 0,
    });

    touchStartRef.current = null;
  }, [
    clearLongPressTimer,
    swipeThreshold,
    onTap,
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
  ]);

  // イベントリスナーの設定
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    element.addEventListener('touchstart', handleTouchStart, { passive: !preventScroll });
    element.addEventListener('touchmove', handleTouchMove, { passive: !preventScroll });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd, preventScroll]);

  return {
    ref: elementRef,
    gestureState,
  };
};

/**
 * スワイプ削除専用フック
 */
export const useSwipeToDelete = (onDelete: () => void, threshold: number = 100) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [swipeOffset, setSwipeOffset] = useState(0);

  const { ref, gestureState } = useTouchGestures({
    onSwipeLeft: () => {
      setIsRevealed(true);
    },
    onSwipeRight: () => {
      if (isRevealed) {
        setIsRevealed(false);
        setSwipeOffset(0);
      }
    },
    swipeThreshold: threshold,
    preventScroll: true,
  });

  // スワイプ中のオフセット計算
  useEffect(() => {
    if (gestureState.isSwiping && gestureState.swipeDirection === 'left') {
      const offset = Math.min(gestureState.swipeDistance, threshold);
      setSwipeOffset(-offset);
    } else if (gestureState.isSwiping && gestureState.swipeDirection === 'right' && isRevealed) {
      const offset = Math.max(0, threshold - gestureState.swipeDistance);
      setSwipeOffset(-offset);
    } else if (!gestureState.isSwiping) {
      setSwipeOffset(isRevealed ? -threshold : 0);
    }
  }, [gestureState, isRevealed, threshold]);

  const handleDelete = useCallback(() => {
    onDelete();
    setIsRevealed(false);
    setSwipeOffset(0);
  }, [onDelete]);

  const handleCancel = useCallback(() => {
    setIsRevealed(false);
    setSwipeOffset(0);
  }, []);

  return {
    ref,
    isRevealed,
    swipeOffset,
    onDelete: handleDelete,
    onCancel: handleCancel,
    gestureState,
  };
};

/**
 * プルトゥリフレッシュフック
 */
export const usePullToRefresh = (onRefresh: () => Promise<void>, threshold: number = 80) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);

  const { ref, gestureState } = useTouchGestures({
    onSwipeDown: async () => {
      if (gestureState.swipeDistance > threshold && !isRefreshing) {
        setIsRefreshing(true);
        try {
          await onRefresh();
        } finally {
          setIsRefreshing(false);
          setPullDistance(0);
        }
      }
    },
    swipeThreshold: threshold,
  });

  // プル中の距離計算
  useEffect(() => {
    if (gestureState.isSwiping && gestureState.swipeDirection === 'down') {
      const distance = Math.min(gestureState.swipeDistance, threshold * 1.5);
      setPullDistance(distance);
    } else if (!gestureState.isSwiping && !isRefreshing) {
      setPullDistance(0);
    }
  }, [gestureState, threshold, isRefreshing]);

  return {
    ref,
    isRefreshing,
    pullDistance,
    isPulling: gestureState.isSwiping && gestureState.swipeDirection === 'down',
    canRefresh: pullDistance > threshold,
  };
};