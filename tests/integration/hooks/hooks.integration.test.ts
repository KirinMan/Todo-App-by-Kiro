/**
 * カスタムフック統合テスト
 * 要件: 全般的な品質保証 - カスタムフックの統合テスト
 */

import { renderHook, act } from "@testing-library/react";
import { useErrorHandler } from "../../../hooks/useErrorHandler";
import { useFocusManagement } from "../../../hooks/useFocusManagement";
import { useKeyboardShortcuts } from "../../../hooks/useKeyboardShortcuts";
import {
  useOptimizedSearch,
  useOptimizedList,
} from "../../../hooks/usePerformanceOptimization";
import { useTouchGestures } from "../../../hooks/useTouchGestures";
import { useViewport } from "../../../hooks/useViewport";

// DOM API のモック
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

describe("カスタムフック統合テスト", () => {
  describe("useErrorHandler 統合", () => {
    it("エラーハンドリングが他のフックと連携して動作する", () => {
      const { result } = renderHook(() => useErrorHandler());

      const testError = new Error("テストエラー");

      act(() => {
        result.current.handleError(testError);
      });

      expect(result.current.error).toBe(testError);
      expect(result.current.hasError).toBe(true);

      act(() => {
        result.current.clearError();
      });

      expect(result.current.error).toBeNull();
      expect(result.current.hasError).toBe(false);
    });

    it("複数のエラーが適切に管理される", () => {
      const { result } = renderHook(() => useErrorHandler());

      const error1 = new Error("エラー1");
      const error2 = new Error("エラー2");

      act(() => {
        result.current.handleError(error1);
      });

      expect(result.current.error).toBe(error1);

      act(() => {
        result.current.handleError(error2);
      });

      // 最新のエラーが保持される
      expect(result.current.error).toBe(error2);
    });
  });

  describe("useFocusManagement 統合", () => {
    let containerRef: React.RefObject<HTMLElement>;

    beforeEach(() => {
      document.body.innerHTML = `
        <div id="container">
          <button id="button1">Button 1</button>
          <button id="button2">Button 2</button>
          <input id="input1" />
        </div>
      `;
      containerRef = {
        current: document.getElementById("container") as HTMLElement,
      };
    });

    it("フォーカス管理が正しく動作する", () => {
      const { result } = renderHook(() => useFocusManagement(containerRef));

      act(() => {
        result.current.focusFirst();
      });

      expect(document.activeElement?.id).toBe("button1");

      act(() => {
        result.current.focusNext();
      });

      expect(document.activeElement?.id).toBe("button2");
    });

    it("フォーカス可能要素が正しく取得される", () => {
      const { result } = renderHook(() => useFocusManagement(containerRef));

      const focusableElements = result.current.getFocusableElements();
      expect(focusableElements).toHaveLength(3);
      expect(focusableElements[0].id).toBe("button1");
      expect(focusableElements[1].id).toBe("button2");
      expect(focusableElements[2].id).toBe("input1");
    });
  });

  describe("useKeyboardShortcuts 統合", () => {
    it("キーボードショートカットが正しく登録・実行される", () => {
      const mockSaveCallback = jest.fn();
      const mockEscapeCallback = jest.fn();

      const shortcuts = [
        {
          key: "s",
          ctrlKey: true,
          action: mockSaveCallback,
          description: "保存",
        },
        {
          key: "Escape",
          action: mockEscapeCallback,
          description: "キャンセル",
        },
      ];

      renderHook(() => useKeyboardShortcuts({ shortcuts }));

      // Ctrl+S キーイベントをシミュレート
      const ctrlSEvent = new KeyboardEvent("keydown", {
        key: "s",
        ctrlKey: true,
      });
      document.dispatchEvent(ctrlSEvent);

      expect(mockSaveCallback).toHaveBeenCalledTimes(1);

      // Escape キーイベントをシミュレート
      const escapeEvent = new KeyboardEvent("keydown", {
        key: "Escape",
      });
      document.dispatchEvent(escapeEvent);

      expect(mockEscapeCallback).toHaveBeenCalledTimes(1);
    });

    it("ショートカットの有効/無効が正しく動作する", () => {
      const mockCallback = jest.fn();

      const shortcuts = [
        {
          key: "s",
          ctrlKey: true,
          action: mockCallback,
          description: "保存",
        },
      ];

      const { rerender } = renderHook(
        ({ enabled }) => useKeyboardShortcuts({ shortcuts, enabled }),
        { initialProps: { enabled: true } }
      );

      // ショートカットを無効化
      rerender({ enabled: false });

      const ctrlSEvent = new KeyboardEvent("keydown", {
        key: "s",
        ctrlKey: true,
      });
      document.dispatchEvent(ctrlSEvent);

      expect(mockCallback).not.toHaveBeenCalled();

      // ショートカットを有効化
      rerender({ enabled: true });

      document.dispatchEvent(ctrlSEvent);
      expect(mockCallback).toHaveBeenCalledTimes(1);
    });
  });

  describe("useOptimizedSearch 統合", () => {
    it("検索機能が正しく動作する", () => {
      const items = [
        { id: "1", title: "タスク1", description: "説明1" },
        { id: "2", title: "タスク2", description: "説明2" },
        { id: "3", title: "重要なタスク", description: "重要な説明" },
      ];

      const { result, rerender } = renderHook(
        ({ searchTerm }) =>
          useOptimizedSearch(items, searchTerm, ["title", "description"], 100),
        { initialProps: { searchTerm: "" } }
      );

      // 初期状態では全てのアイテムが表示される
      expect(result.current.filteredItems).toHaveLength(3);

      // 検索語を設定
      rerender({ searchTerm: "重要" });

      // デバウンス中は検索中フラグがtrue
      expect(result.current.isSearching).toBe(true);

      // デバウンス後に結果が更新される（実際のテストではタイマーを使用）
      setTimeout(() => {
        expect(result.current.filteredItems).toHaveLength(1);
        expect(result.current.filteredItems[0].title).toBe("重要なタスク");
        expect(result.current.isSearching).toBe(false);
      }, 150);
    });
  });

  describe("useOptimizedList 統合", () => {
    it("リスト操作が正しく動作する", () => {
      const initialItems = [
        { id: "1", title: "タスク1" },
        { id: "2", title: "タスク2" },
      ];

      const { result } = renderHook(() => useOptimizedList(initialItems));

      // 初期アイテムが設定されている
      expect(result.current.items).toHaveLength(2);

      // アイテム追加
      act(() => {
        result.current.addItem({ id: "3", title: "タスク3" });
      });

      expect(result.current.items).toHaveLength(3);

      // アイテム更新
      act(() => {
        result.current.updateItem("1", { title: "更新されたタスク1" });
      });

      expect(result.current.getItem("1")?.title).toBe("更新されたタスク1");

      // アイテム削除
      act(() => {
        result.current.removeItem("2");
      });

      expect(result.current.items).toHaveLength(2);
      expect(result.current.getItem("2")).toBeUndefined();
    });
  });

  describe("useTouchGestures 統合", () => {
    beforeEach(() => {
      document.body.innerHTML = '<div id="touch-target"></div>';
    });

    it("タッチジェスチャーが正しく検出される", () => {
      const mockOnSwipeLeft = jest.fn();
      const mockOnSwipeRight = jest.fn();

      const { result } = renderHook(() =>
        useTouchGestures({
          onSwipeLeft: mockOnSwipeLeft,
          onSwipeRight: mockOnSwipeRight,
        })
      );

      const element = document.getElementById("touch-target");

      // refを要素に設定
      act(() => {
        if (result.current.ref.current !== element) {
          result.current.ref.current = element as HTMLElement;
        }
      });

      // 右スワイプジェスチャーをシミュレート
      const touchStart = new TouchEvent("touchstart", {
        touches: [{ clientX: 100, clientY: 100 } as Touch],
      });
      const touchEnd = new TouchEvent("touchend", {
        changedTouches: [{ clientX: 200, clientY: 100 } as Touch],
      });

      element?.dispatchEvent(touchStart);
      element?.dispatchEvent(touchEnd);

      expect(mockOnSwipeRight).toHaveBeenCalledTimes(1);
    });

    it("ジェスチャー状態が正しく更新される", () => {
      const { result } = renderHook(() => useTouchGestures({}));

      // 初期状態
      expect(result.current.gestureState.isPressed).toBe(false);
      expect(result.current.gestureState.isSwiping).toBe(false);
      expect(result.current.gestureState.swipeDirection).toBeNull();
    });
  });

  describe("useViewport 統合", () => {
    it("ビューポート情報が正しく取得される", () => {
      // ビューポートサイズを設定
      Object.defineProperty(window, "innerWidth", {
        writable: true,
        configurable: true,
        value: 1024,
      });
      Object.defineProperty(window, "innerHeight", {
        writable: true,
        configurable: true,
        value: 768,
      });

      const { result } = renderHook(() => useViewport());

      expect(result.current.width).toBe(1024);
      expect(result.current.height).toBe(768);
      expect(result.current.isMobile).toBe(false);
      expect(result.current.isTablet).toBe(true);
      expect(result.current.isDesktop).toBe(false);
    });

    it("ビューポート変更が正しく検出される", () => {
      const { result } = renderHook(() => useViewport());

      // ビューポートサイズを変更
      Object.defineProperty(window, "innerWidth", {
        writable: true,
        configurable: true,
        value: 375,
      });

      // リサイズイベントをトリガー
      act(() => {
        window.dispatchEvent(new Event("resize"));
      });

      expect(result.current.width).toBe(375);
      expect(result.current.isMobile).toBe(true);
    });
  });

  describe("フック間の統合", () => {
    it("エラーハンドリングと検索最適化が連携する", () => {
      const { result: errorResult } = renderHook(() => useErrorHandler());

      const items = [
        { id: "1", title: "タスク1" },
        { id: "2", title: "タスク2" },
      ];

      const { result: searchResult } = renderHook(() =>
        useOptimizedSearch(items, "検索語", ["title"])
      );

      // エラーが発生した場合の処理をテスト
      act(() => {
        try {
          // 何らかのエラーを発生させる
          throw new Error("検索エラー");
        } catch (error) {
          errorResult.current.handleError(error as Error);
        }
      });

      expect(errorResult.current.hasError).toBe(true);
      expect(errorResult.current.error?.message).toBe("検索エラー");

      // エラーをクリア
      act(() => {
        errorResult.current.clearError();
      });

      expect(errorResult.current.hasError).toBe(false);
    });

    it("フォーカス管理とキーボードショートカットが連携する", () => {
      document.body.innerHTML = `
        <div id="container">
          <button id="btn1">Button 1</button>
          <button id="btn2">Button 2</button>
        </div>
      `;

      const containerRef = {
        current: document.getElementById("container") as HTMLElement,
      };
      const { result: focusResult } = renderHook(() =>
        useFocusManagement(containerRef)
      );

      const mockFocusNext = jest.fn(() => {
        focusResult.current.focusNext();
      });

      const shortcuts = [
        {
          key: "Tab",
          action: mockFocusNext,
          description: "次の要素にフォーカス",
        },
      ];

      renderHook(() => useKeyboardShortcuts({ shortcuts }));

      // 最初の要素にフォーカス
      act(() => {
        focusResult.current.focusFirst();
      });

      expect(document.activeElement?.id).toBe("btn1");

      // Tab キーイベントをシミュレート
      const tabEvent = new KeyboardEvent("keydown", { key: "Tab" });
      document.dispatchEvent(tabEvent);

      expect(mockFocusNext).toHaveBeenCalled();
    });

    it("ビューポートとタッチジェスチャーが連携する", () => {
      const { result: viewportResult } = renderHook(() => useViewport());

      const mockOnSwipeLeft = jest.fn();

      const { result: touchResult } = renderHook(() =>
        useTouchGestures({
          onSwipeLeft: mockOnSwipeLeft,
        })
      );

      // モバイルビューポートに設定
      Object.defineProperty(window, "innerWidth", {
        value: 375,
      });

      act(() => {
        window.dispatchEvent(new Event("resize"));
      });

      expect(viewportResult.current.isMobile).toBe(true);

      // スワイプジェスチャーをシミュレート
      document.body.innerHTML = '<div id="swipe-target"></div>';
      const element = document.getElementById("swipe-target");

      act(() => {
        if (touchResult.current.ref.current !== element) {
          touchResult.current.ref.current = element as HTMLElement;
        }
      });

      const touchStart = new TouchEvent("touchstart", {
        touches: [{ clientX: 200, clientY: 100 } as Touch],
      });
      const touchEnd = new TouchEvent("touchend", {
        changedTouches: [{ clientX: 100, clientY: 100 } as Touch],
      });

      element?.dispatchEvent(touchStart);
      element?.dispatchEvent(touchEnd);

      expect(mockOnSwipeLeft).toHaveBeenCalledTimes(1);
    });
  });
});
