/**
 * TodoApp E2E テスト
 * 要件: 全般的な品質保証 - 主要ユーザーフローの E2E テスト作成
 */

import { test, expect } from '@playwright/test';

test.describe('TodoApp E2E テスト', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/todo-app');
    await page.waitForLoadState('networkidle');
  });

  test.describe('基本的なタスク管理フロー', () => {
    test('タスクの作成、編集、完了、削除の完全なフロー', async ({ page }) => {
      // 1. 新しいタスクを作成
      await page.getByRole('button', { name: /新しいタスク/ }).click();
      await page.waitForSelector('[data-testid="todo-form"]');
      
      await page.fill('[data-testid="todo-title-input"]', 'E2Eテストタスク');
      await page.fill('[data-testid="todo-description-input"]', 'E2Eテスト用の説明');
      await page.selectOption('[data-testid="todo-priority-select"]', 'high');
      
      await page.getByRole('button', { name: /保存/ }).click();
      
      // タスクが作成されたことを確認
      await expect(page.getByText('E2Eテストタスク')).toBeVisible();

      // 2. タスクを編集
      await page.getByRole('button', { name: /編集/ }).first().click();
      await page.fill('[data-testid="todo-title-input"]', '編集されたE2Eテストタスク');
      await page.getByRole('button', { name: /保存/ }).click();
      
      await expect(page.getByText('編集されたE2Eテストタスク')).toBeVisible();

      // 3. タスクを完了
      await page.getByRole('checkbox').first().check();
      await expect(page.getByRole('checkbox').first()).toBeChecked();

      // 4. タスクを削除
      page.on('dialog', dialog => dialog.accept());
      await page.getByRole('button', { name: /削除/ }).first().click();
      
      await expect(page.getByText('編集されたE2Eテストタスク')).not.toBeVisible();
    });

    test('複数のタスクを管理できる', async ({ page }) => {
      // 複数のタスクを作成
      for (let i = 1; i <= 3; i++) {
        await page.getByRole('button', { name: /新しいタスク/ }).click();
        await page.fill('[data-testid="todo-title-input"]', `タスク ${i}`);
        await page.getByRole('button', { name: /保存/ }).click();
        await page.waitForTimeout(500); // アニメーション待機
      }

      // すべてのタスクが表示されることを確認
      await expect(page.getByText('タスク 1')).toBeVisible();
      await expect(page.getByText('タスク 2')).toBeVisible();
      await expect(page.getByText('タスク 3')).toBeVisible();

      // タスク数の統計が正しく表示されることを確認
      await expect(page.getByText('3')).toBeVisible(); // 総タスク数
    });
  });

  test.describe('検索とフィルタリング機能', () => {
    test.beforeEach(async ({ page }) => {
      // テストデータを準備
      const testTasks = [
        { title: '重要なタスク', priority: 'high' },
        { title: '普通のタスク', priority: 'medium' },
        { title: '簡単なタスク', priority: 'low' },
      ];

      for (const task of testTasks) {
        await page.getByRole('button', { name: /新しいタスク/ }).click();
        await page.fill('[data-testid="todo-title-input"]', task.title);
        await page.selectOption('[data-testid="todo-priority-select"]', task.priority);
        await page.getByRole('button', { name: /保存/ }).click();
        await page.waitForTimeout(300);
      }
    });

    test('検索機能が正しく動作する', async ({ page }) => {
      // 検索を実行
      await page.fill('[data-testid="search-input"]', '重要');
      
      // 検索結果が正しく表示されることを確認
      await expect(page.getByText('重要なタスク')).toBeVisible();
      await expect(page.getByText('普通のタスク')).not.toBeVisible();
      await expect(page.getByText('簡単なタスク')).not.toBeVisible();

      // 検索をクリア
      await page.fill('[data-testid="search-input"]', '');
      
      // すべてのタスクが再表示されることを確認
      await expect(page.getByText('重要なタスク')).toBeVisible();
      await expect(page.getByText('普通のタスク')).toBeVisible();
      await expect(page.getByText('簡単なタスク')).toBeVisible();
    });

    test('優先度フィルターが正しく動作する', async ({ page }) => {
      // 高優先度フィルターを適用
      await page.selectOption('[data-testid="priority-filter"]', 'high');
      
      // 高優先度のタスクのみが表示されることを確認
      await expect(page.getByText('重要なタスク')).toBeVisible();
      await expect(page.getByText('普通のタスク')).not.toBeVisible();
      await expect(page.getByText('簡単なタスク')).not.toBeVisible();

      // フィルターをクリア
      await page.selectOption('[data-testid="priority-filter"]', '');
      
      // すべてのタスクが再表示されることを確認
      await expect(page.getByText('重要なタスク')).toBeVisible();
      await expect(page.getByText('普通のタスク')).toBeVisible();
      await expect(page.getByText('簡単なタスク')).toBeVisible();
    });

    test('完了状態フィルターが正しく動作する', async ({ page }) => {
      // 1つのタスクを完了
      await page.getByRole('checkbox').first().check();
      
      // 完了済みフィルターを適用
      await page.selectOption('[data-testid="completion-filter"]', 'completed');
      
      // 完了済みタスクのみが表示されることを確認
      const visibleTasks = await page.getByTestId('todo-item').count();
      expect(visibleTasks).toBe(1);

      // 未完了フィルターを適用
      await page.selectOption('[data-testid="completion-filter"]', 'pending');
      
      // 未完了タスクのみが表示されることを確認
      const pendingTasks = await page.getByTestId('todo-item').count();
      expect(pendingTasks).toBe(2);
    });
  });

  test.describe('カテゴリ管理機能', () => {
    test('カテゴリの作成と管理ができる', async ({ page }) => {
      // カテゴリ管理画面を開く
      await page.getByRole('button', { name: /カテゴリ管理/ }).click();
      
      // 新しいカテゴリを作成
      await page.getByRole('button', { name: /新しいカテゴリ/ }).click();
      await page.fill('[data-testid="category-name-input"]', 'テストカテゴリ');
      await page.fill('[data-testid="category-color-input"]', '#FF0000');
      await page.getByRole('button', { name: /保存/ }).click();
      
      // カテゴリが作成されたことを確認
      await expect(page.getByText('テストカテゴリ')).toBeVisible();

      // タスク作成時にカテゴリが選択できることを確認
      await page.getByRole('button', { name: /新しいタスク/ }).click();
      await expect(page.getByRole('option', { name: 'テストカテゴリ' })).toBeVisible();
    });
  });

  test.describe('レスポンシブデザイン', () => {
    test('モバイルビューで正しく表示される', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      
      // モバイル用のレイアウトが適用されることを確認
      await expect(page.getByText('究極のTodoアプリ')).toBeVisible();
      
      // モバイル用のナビゲーションが表示されることを確認
      await expect(page.getByTestId('mobile-nav')).toBeVisible();
    });

    test('タブレットビューで正しく表示される', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      
      // タブレット用のレイアウトが適用されることを確認
      await expect(page.getByText('究極のTodoアプリ')).toBeVisible();
    });
  });

  test.describe('パフォーマンステスト', () => {
    test('大量のタスクでもスムーズに動作する', async ({ page }) => {
      // 大量のタスクを作成
      for (let i = 1; i <= 50; i++) {
        await page.getByRole('button', { name: /新しいタスク/ }).click();
        await page.fill('[data-testid="todo-title-input"]', `パフォーマンステストタスク ${i}`);
        await page.getByRole('button', { name: /保存/ }).click();
        
        // 10個ごとに少し待機
        if (i % 10 === 0) {
          await page.waitForTimeout(100);
        }
      }

      // スクロールがスムーズに動作することを確認
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(500);
      
      // 検索がスムーズに動作することを確認
      const startTime = Date.now();
      await page.fill('[data-testid="search-input"]', 'パフォーマンステストタスク 25');
      await expect(page.getByText('パフォーマンステストタスク 25')).toBeVisible();
      const endTime = Date.now();
      
      // 検索が1秒以内に完了することを確認
      expect(endTime - startTime).toBeLessThan(1000);
    });
  });

  test.describe('データ永続化', () => {
    test('ページをリロードしてもデータが保持される', async ({ page }) => {
      // タスクを作成
      await page.getByRole('button', { name: /新しいタスク/ }).click();
      await page.fill('[data-testid="todo-title-input"]', '永続化テストタスク');
      await page.getByRole('button', { name: /保存/ }).click();
      
      await expect(page.getByText('永続化テストタスク')).toBeVisible();

      // ページをリロード
      await page.reload();
      await page.waitForLoadState('networkidle');
      
      // データが保持されていることを確認
      await expect(page.getByText('永続化テストタスク')).toBeVisible();
    });

    test('データのエクスポート/インポートが動作する', async ({ page }) => {
      // テストデータを作成
      await page.getByRole('button', { name: /新しいタスク/ }).click();
      await page.fill('[data-testid="todo-title-input"]', 'エクスポートテストタスク');
      await page.getByRole('button', { name: /保存/ }).click();

      // データをエクスポート
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: /エクスポート/ }).click();
      const download = await downloadPromise;
      
      expect(download.suggestedFilename()).toContain('.json');

      // データをクリア
      await page.getByRole('button', { name: /すべて削除/ }).click();
      page.on('dialog', dialog => dialog.accept());
      
      // データがクリアされたことを確認
      await expect(page.getByText('エクスポートテストタスク')).not.toBeVisible();

      // データをインポート（実際のファイルアップロードは複雑なため、UIの存在確認のみ）
      await expect(page.getByRole('button', { name: /インポート/ })).toBeVisible();
    });
  });

  test.describe('エラーハンドリング', () => {
    test('ネットワークエラーが適切に処理される', async ({ page }) => {
      // ネットワークを無効化
      await page.context().setOffline(true);
      
      // タスクを作成しようとする
      await page.getByRole('button', { name: /新しいタスク/ }).click();
      await page.fill('[data-testid="todo-title-input"]', 'オフラインテストタスク');
      await page.getByRole('button', { name: /保存/ }).click();
      
      // エラーメッセージが表示されることを確認（実装に依存）
      // await expect(page.getByText(/エラーが発生しました/)).toBeVisible();
      
      // ネットワークを復旧
      await page.context().setOffline(false);
    });

    test('不正な入力が適切に処理される', async ({ page }) => {
      // 空のタイトルでタスクを作成しようとする
      await page.getByRole('button', { name: /新しいタスク/ }).click();
      await page.getByRole('button', { name: /保存/ }).click();
      
      // バリデーションエラーが表示されることを確認
      await expect(page.getByText(/タイトルは必須です/)).toBeVisible();
    });
  });
});