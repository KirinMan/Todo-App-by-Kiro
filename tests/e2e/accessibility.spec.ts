/**
 * アクセシビリティ E2E テスト
 * 要件: 全般的な品質保証 - アクセシビリティテストの自動化
 */

import { test, expect } from '@playwright/test';
import { injectAxe, checkA11y } from '@axe-core/playwright';

test.describe('アクセシビリティテスト', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/todo-app');
    await page.waitForLoadState('networkidle');
    await injectAxe(page);
  });

  test('メインページのアクセシビリティ', async ({ page }) => {
    await checkA11y(page, null, {
      detailedReport: true,
      detailedReportOptions: { html: true },
    });
  });

  test('タスク作成フォームのアクセシビリティ', async ({ page }) => {
    await page.getByRole('button', { name: /新しいタスク/ }).click();
    await page.waitForSelector('[data-testid="todo-form"]');
    
    await checkA11y(page, '[data-testid="todo-form"]', {
      detailedReport: true,
      detailedReportOptions: { html: true },
    });
  });

  test('キーボードナビゲーション', async ({ page }) => {
    // Tab キーでナビゲーション
    await page.keyboard.press('Tab');
    let focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedElement).toBeTruthy();

    // 複数回 Tab を押してナビゲーション
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      focusedElement = await page.evaluate(() => document.activeElement?.tagName);
      expect(focusedElement).toBeTruthy();
    }

    // Shift+Tab で逆方向ナビゲーション
    await page.keyboard.press('Shift+Tab');
    focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedElement).toBeTruthy();
  });

  test('フォーカス管理', async ({ page }) => {
    // モーダルを開く
    await page.getByRole('button', { name: /新しいタスク/ }).click();
    
    // フォーカスがモーダル内に移動することを確認
    const focusedElement = await page.evaluate(() => {
      const activeElement = document.activeElement;
      const modal = document.querySelector('[data-testid="todo-form"]');
      return modal?.contains(activeElement);
    });
    
    expect(focusedElement).toBe(true);

    // Escape キーでモーダルを閉じる
    await page.keyboard.press('Escape');
    
    // フォーカスが元の位置に戻ることを確認
    await page.waitForTimeout(500);
    const returnedFocus = await page.evaluate(() => {
      return document.activeElement?.getAttribute('data-testid') || document.activeElement?.textContent;
    });
    
    expect(returnedFocus).toBeTruthy();
  });

  test('ARIA ラベルとロール', async ({ page }) => {
    // メインコンテンツエリアの確認
    await expect(page.getByRole('main')).toBeVisible();
    
    // ボタンのロールとラベル
    const buttons = await page.getByRole('button').all();
    expect(buttons.length).toBeGreaterThan(0);
    
    for (const button of buttons) {
      const accessibleName = await button.getAttribute('aria-label') || await button.textContent();
      expect(accessibleName).toBeTruthy();
    }

    // フォームコントロールのラベル
    await page.getByRole('button', { name: /新しいタスク/ }).click();
    
    const titleInput = page.getByRole('textbox', { name: /タイトル/ });
    await expect(titleInput).toBeVisible();
    
    const descriptionInput = page.getByRole('textbox', { name: /説明/ });
    await expect(descriptionInput).toBeVisible();
  });

  test('カラーコントラスト', async ({ page }) => {
    // axe-core でカラーコントラストをチェック
    await checkA11y(page, null, {
      rules: {
        'color-contrast': { enabled: true },
      },
      detailedReport: true,
    });
  });

  test('スクリーンリーダー対応', async ({ page }) => {
    // ライブリージョンの確認
    const liveRegions = await page.locator('[aria-live]').all();
    
    for (const region of liveRegions) {
      const ariaLive = await region.getAttribute('aria-live');
      expect(['polite', 'assertive', 'off']).toContain(ariaLive);
    }

    // 見出し構造の確認
    const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
    expect(headings.length).toBeGreaterThan(0);
    
    // h1 が存在することを確認
    await expect(page.locator('h1')).toBeVisible();
  });

  test('フォームのアクセシビリティ', async ({ page }) => {
    await page.getByRole('button', { name: /新しいタスク/ }).click();
    
    // 必須フィールドのマーク
    const requiredFields = await page.locator('[required], [aria-required="true"]').all();
    expect(requiredFields.length).toBeGreaterThan(0);
    
    // エラーメッセージの関連付け
    await page.getByRole('button', { name: /保存/ }).click();
    
    const errorMessages = await page.locator('[role="alert"], .error-message').all();
    for (const errorMessage of errorMessages) {
      const isVisible = await errorMessage.isVisible();
      if (isVisible) {
        const id = await errorMessage.getAttribute('id');
        if (id) {
          const associatedField = await page.locator(`[aria-describedby*="${id}"]`).first();
          await expect(associatedField).toBeVisible();
        }
      }
    }
  });

  test('動的コンテンツのアクセシビリティ', async ({ page }) => {
    // タスクを追加
    await page.getByRole('button', { name: /新しいタスク/ }).click();
    await page.fill('[data-testid="todo-title-input"]', 'アクセシビリティテストタスク');
    await page.getByRole('button', { name: /保存/ }).click();
    
    // 新しく追加されたコンテンツがアクセシブルであることを確認
    await checkA11y(page, '[data-testid="todo-list"]', {
      detailedReport: true,
    });
    
    // 動的に追加されたタスクがスクリーンリーダーで読み上げ可能であることを確認
    const newTask = page.getByText('アクセシビリティテストタスク');
    await expect(newTask).toBeVisible();
    
    const ariaLabel = await newTask.getAttribute('aria-label');
    const textContent = await newTask.textContent();
    expect(ariaLabel || textContent).toBeTruthy();
  });

  test('モバイルアクセシビリティ', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    
    // タッチターゲットのサイズ確認
    const buttons = await page.getByRole('button').all();
    
    for (const button of buttons) {
      const boundingBox = await button.boundingBox();
      if (boundingBox) {
        // WCAG 2.1 AA: タッチターゲットは最低 44x44 ピクセル
        expect(boundingBox.width).toBeGreaterThanOrEqual(44);
        expect(boundingBox.height).toBeGreaterThanOrEqual(44);
      }
    }
    
    // モバイルビューでのアクセシビリティチェック
    await checkA11y(page, null, {
      detailedReport: true,
    });
  });

  test('高コントラストモード', async ({ page }) => {
    // 高コントラストモードをシミュレート
    await page.emulateMedia({ colorScheme: 'dark' });
    
    // ダークモードでのアクセシビリティチェック
    await checkA11y(page, null, {
      rules: {
        'color-contrast': { enabled: true },
      },
      detailedReport: true,
    });
  });

  test('アニメーション設定の尊重', async ({ page }) => {
    // prefers-reduced-motion をシミュレート
    await page.emulateMedia({ reducedMotion: 'reduce' });
    
    // アニメーションが無効化されていることを確認
    const animatedElements = await page.locator('[class*="animate"], [class*="transition"]').all();
    
    for (const element of animatedElements) {
      const computedStyle = await element.evaluate((el) => {
        return window.getComputedStyle(el).getPropertyValue('animation-duration');
      });
      
      // アニメーション時間が0または非常に短いことを確認
      expect(['0s', '0.01s', '']).toContain(computedStyle);
    }
  });

  test('言語設定とローカライゼーション', async ({ page }) => {
    // HTML lang 属性の確認
    const htmlLang = await page.getAttribute('html', 'lang');
    expect(htmlLang).toBeTruthy();
    
    // 日本語コンテンツの確認
    const japaneseText = await page.getByText('究極のTodoアプリ');
    await expect(japaneseText).toBeVisible();
    
    // 言語固有のアクセシビリティチェック
    await checkA11y(page, null, {
      locale: 'ja-JP',
      detailedReport: true,
    });
  });
});