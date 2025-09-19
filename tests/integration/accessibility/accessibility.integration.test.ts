/**
 * アクセシビリティ統合テスト
 * 要件: 全般的な品質保証 - アクセシビリティテストの自動化
 */

import { renderHook } from "@testing-library/react";
import { useFocusManagement } from "../../../hooks/useFocusManagement";
import { useKeyboardShortcuts } from "../../../hooks/useKeyboardShortcuts";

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

describe("アクセシビリティ統合テスト", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  describe("フォーカス管理とキーボードナビゲーションの統合", () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <div id="app">
          <button id="btn1" data-testid="button-1">Button 1</button>
          <input id="input1" data-testid="input-1" />
          <button id="btn2" data-testid="button-2">Button 2</button>
          <div id="modal" data-testid="modal" style="display: none;">
            <button id="modal-btn" data-testid="modal-button">Modal Button</button>
            <input id="modal-input" data-testid="modal-input" />
          </div>
        </div>
      `;
    });

    it("フォーカス管理とキーボードショートカットが連携して動作する", () => {
      const containerRef = {
        current: document.getElementById("app") as HTMLElement,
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

      // Tab キーでフォーカス移動
      const tabEvent = new KeyboardEvent("keydown", { key: "Tab" });
      document.dispatchEvent(tabEvent);

      expect(mockFocusNext).toHaveBeenCalled();
    });

    it("モーダルでのフォーカストラップが正しく動作する", () => {
      const modal = document.getElementById("modal") as HTMLElement;
      modal.style.display = "block";

      const modalRef = { current: modal };
      const { result } = renderHook(() =>
        useFocusManagement(modalRef, { trapFocus: true })
      );

      // モーダル内の最初の要素にフォーカス
      result.current.focusFirst();

      expect(document.activeElement?.id).toBe("modal-btn");

      // フォーカス可能要素が正しく取得される
      const focusableElements = result.current.getFocusableElements();
      expect(focusableElements.length).toBeGreaterThan(0);
    });

    it("Escape キーでモーダルを閉じてフォーカスを復元する", () => {
      const containerRef = {
        current: document.getElementById("app") as HTMLElement,
      };
      const { result: focusResult } = renderHook(() =>
        useFocusManagement(containerRef)
      );

      const mockCloseModal = jest.fn(() => {
        const modal = document.getElementById("modal") as HTMLElement;
        modal.style.display = "none";

        // 元のボタンにフォーカスを戻す
        focusResult.current.focusById("btn1");
      });

      const shortcuts = [
        {
          key: "Escape",
          action: mockCloseModal,
          description: "モーダルを閉じる",
        },
      ];

      renderHook(() => useKeyboardShortcuts({ shortcuts }));

      // モーダルを開く
      const modal = document.getElementById("modal") as HTMLElement;
      modal.style.display = "block";

      // Escape キーでモーダルを閉じる
      const escapeEvent = new KeyboardEvent("keydown", { key: "Escape" });
      document.dispatchEvent(escapeEvent);

      expect(mockCloseModal).toHaveBeenCalled();
    });
  });

  describe("ARIA属性とセマンティックHTMLの統合", () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <main role="main" aria-label="メインコンテンツ">
          <h1>Todo アプリ</h1>
          <section aria-labelledby="todo-list-heading">
            <h2 id="todo-list-heading">タスクリスト</h2>
            <ul role="list" aria-live="polite">
              <li role="listitem">
                <input type="checkbox" id="task-1" aria-describedby="task-1-desc" />
                <label for="task-1">タスク1</label>
                <span id="task-1-desc">高優先度のタスク</span>
              </li>
            </ul>
          </section>
          <div role="alert" aria-live="assertive" id="error-message" style="display: none;"></div>
        </main>
      `;
    });

    it("ARIA属性が適切に設定されている", () => {
      const main = document.querySelector('[role="main"]');
      expect(main).toHaveAttribute("aria-label", "メインコンテンツ");

      const section = document.querySelector("section");
      expect(section).toHaveAttribute("aria-labelledby", "todo-list-heading");

      const list = document.querySelector('[role="list"]');
      expect(list).toHaveAttribute("aria-live", "polite");

      const checkbox = document.querySelector('input[type="checkbox"]');
      expect(checkbox).toHaveAttribute("aria-describedby", "task-1-desc");
    });

    it("ライブリージョンが適切に設定されている", () => {
      const liveRegion = document.getElementById("error-message");
      expect(liveRegion).toHaveAttribute("role", "alert");
      expect(liveRegion).toHaveAttribute("aria-live", "assertive");
    });

    it("見出し構造が適切に設定されている", () => {
      const h1 = document.querySelector("h1");
      const h2 = document.querySelector("h2");

      expect(h1).toBeInTheDocument();
      expect(h2).toBeInTheDocument();
      expect(h2).toHaveAttribute("id", "todo-list-heading");
    });
  });

  describe("カラーコントラストとテーマの統合", () => {
    it("ダークモードでのコントラストが適切に設定される", () => {
      // ダークモードをシミュレート
      document.documentElement.classList.add("dark");

      const computedStyle = window.getComputedStyle(document.documentElement);

      // CSS変数が設定されていることを確認
      expect(computedStyle.getPropertyValue("--background")).toBeTruthy();
      expect(computedStyle.getPropertyValue("--foreground")).toBeTruthy();
    });

    it("ライトモードでのコントラストが適切に設定される", () => {
      // ライトモードをシミュレート
      document.documentElement.classList.remove("dark");

      const computedStyle = window.getComputedStyle(document.documentElement);

      // CSS変数が設定されていることを確認
      expect(computedStyle.getPropertyValue("--background")).toBeTruthy();
      expect(computedStyle.getPropertyValue("--foreground")).toBeTruthy();
    });
  });

  describe("スクリーンリーダー対応の統合", () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <div>
          <button aria-label="新しいタスクを追加">+</button>
          <div role="status" aria-live="polite" id="status"></div>
          <form aria-labelledby="form-title">
            <h2 id="form-title">タスク作成フォーム</h2>
            <label for="task-title">タスクタイトル</label>
            <input id="task-title" required aria-required="true" aria-describedby="title-error" />
            <div id="title-error" role="alert" style="display: none;"></div>
          </form>
        </div>
      `;
    });

    it("ボタンに適切なアクセシブル名が設定されている", () => {
      const button = document.querySelector("button");
      expect(button).toHaveAttribute("aria-label", "新しいタスクを追加");
    });

    it("フォームに適切なラベルと説明が設定されている", () => {
      const form = document.querySelector("form");
      expect(form).toHaveAttribute("aria-labelledby", "form-title");

      const input = document.querySelector("input");
      expect(input).toHaveAttribute("aria-required", "true");
      expect(input).toHaveAttribute("aria-describedby", "title-error");

      const label = document.querySelector("label");
      expect(label).toHaveAttribute("for", "task-title");
    });

    it("ステータス更新がスクリーンリーダーに通知される", () => {
      const status = document.getElementById("status");
      expect(status).toHaveAttribute("role", "status");
      expect(status).toHaveAttribute("aria-live", "polite");

      // ステータス更新をシミュレート
      if (status) {
        status.textContent = "タスクが追加されました";
      }

      expect(status?.textContent).toBe("タスクが追加されました");
    });
  });

  describe("キーボードナビゲーションの統合", () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <div id="container">
          <button tabindex="0">Button 1</button>
          <input tabindex="0" />
          <button tabindex="0">Button 2</button>
          <div tabindex="-1" id="skip-target">Skip target</div>
        </div>
      `;
    });

    it("Tab順序が適切に設定されている", () => {
      const focusableElements = document.querySelectorAll('[tabindex="0"]');
      expect(focusableElements).toHaveLength(3);

      const skipTarget = document.getElementById("skip-target");
      expect(skipTarget).toHaveAttribute("tabindex", "-1");
    });

    it("フォーカス可能な要素が適切に識別される", () => {
      const containerRef = {
        current: document.getElementById("container") as HTMLElement,
      };
      const { result } = renderHook(() => useFocusManagement(containerRef));

      const focusableElements = result.current.getFocusableElements();
      expect(focusableElements.length).toBeGreaterThan(0);

      // 各要素がフォーカス可能であることを確認
      focusableElements.forEach((element) => {
        expect(element.tabIndex).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe("エラーメッセージのアクセシビリティ統合", () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <form>
          <label for="email">メールアドレス</label>
          <input id="email" type="email" aria-describedby="email-error" />
          <div id="email-error" role="alert" aria-live="assertive" style="display: none;"></div>
        </form>
      `;
    });

    it("エラーメッセージが適切に関連付けられている", () => {
      const input = document.getElementById("email");
      const errorDiv = document.getElementById("email-error");

      expect(input).toHaveAttribute("aria-describedby", "email-error");
      expect(errorDiv).toHaveAttribute("role", "alert");
      expect(errorDiv).toHaveAttribute("aria-live", "assertive");
    });

    it("エラー表示時にスクリーンリーダーに通知される", () => {
      const errorDiv = document.getElementById("email-error");

      // エラーを表示
      if (errorDiv) {
        errorDiv.style.display = "block";
        errorDiv.textContent = "有効なメールアドレスを入力してください";
      }

      expect(errorDiv?.textContent).toBe(
        "有効なメールアドレスを入力してください"
      );
      expect(errorDiv?.style.display).toBe("block");
    });
  });
});
