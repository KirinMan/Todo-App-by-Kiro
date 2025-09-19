/**
 * パフォーマンス E2E テスト
 * 要件: 全般的な品質保証 - パフォーマンステストの実装
 */

import { test, expect } from '@playwright/test';

test.describe('パフォーマンステスト', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/todo-app');
    await page.waitForLoadState('networkidle');
  });

  test('ページ読み込みパフォーマンス', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('/todo-app');
    await page.waitForLoadState('networkidle');
    
    const endTime = Date.now();
    const loadTime = endTime - startTime;
    
    // ページ読み込みが3秒以内に完了することを確認
    expect(loadTime).toBeLessThan(3000);
    
    // Core Web Vitals の測定
    const metrics = await page.evaluate(() => {
      return new Promise((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const metrics: Record<string, number> = {};
          
          entries.forEach((entry) => {
            if (entry.entryType === 'navigation') {
              const navEntry = entry as PerformanceNavigationTiming;
              metrics.FCP = navEntry.loadEventEnd - navEntry.fetchStart;
            }
            if (entry.entryType === 'largest-contentful-paint') {
              metrics.LCP = entry.startTime;
            }
            if (entry.entryType === 'first-input') {
              metrics.FID = (entry as any).processingStart - entry.startTime;
            }
          });
          
          resolve(metrics);
        }).observe({ entryTypes: ['navigation', 'largest-contentful-paint', 'first-input'] });
        
        // タイムアウト設定
        setTimeout(() => resolve({}), 5000);
      });
    });
    
    console.log('Performance Metrics:', metrics);
  });

  test('大量データでのパフォーマンス', async ({ page }) => {
    // 大量のタスクを作成
    const taskCount = 100;
    const startTime = Date.now();
    
    for (let i = 1; i <= taskCount; i++) {
      await page.evaluate((index) => {
        // LocalStorage に直接データを追加してパフォーマンステストを高速化
        const existingData = JSON.parse(localStorage.getItem('todo-store') || '{"todos": [], "categories": []}');
        existingData.todos.push({
          id: `task-${index}`,
          title: `パフォーマンステストタスク ${index}`,
          description: `説明 ${index}`,
          completed: false,
          priority: 'medium',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        localStorage.setItem('todo-store', JSON.stringify(existingData));
      }, i);
    }
    
    // ページをリロードしてデータを読み込み
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    const loadEndTime = Date.now();
    const loadTime = loadEndTime - startTime;
    
    // 大量データでも合理的な時間で読み込まれることを確認
    expect(loadTime).toBeLessThan(5000);
    
    // スクロールパフォーマンステスト
    const scrollStartTime = Date.now();
    
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });
    
    await page.waitForTimeout(100);
    
    const scrollEndTime = Date.now();
    const scrollTime = scrollEndTime - scrollStartTime;
    
    // スクロールが100ms以内に完了することを確認
    expect(scrollTime).toBeLessThan(100);
  });

  test('検索パフォーマンス', async ({ page }) => {
    // テストデータを準備
    await page.evaluate(() => {
      const testData = {
        todos: Array.from({ length: 500 }, (_, i) => ({
          id: `task-${i}`,
          title: `検索テストタスク ${i}`,
          description: `説明 ${i}`,
          completed: i % 2 === 0,
          priority: 'medium',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })),
        categories: [],
      };
      localStorage.setItem('todo-store', JSON.stringify(testData));
    });
    
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // 検索パフォーマンステスト
    const searchStartTime = Date.now();
    
    await page.fill('[data-testid="search-input"]', '検索テストタスク 250');
    
    // 検索結果が表示されるまで待機
    await expect(page.getByText('検索テストタスク 250')).toBeVisible();
    
    const searchEndTime = Date.now();
    const searchTime = searchEndTime - searchStartTime;
    
    // 検索が500ms以内に完了することを確認
    expect(searchTime).toBeLessThan(500);
  });

  test('フィルタリングパフォーマンス', async ({ page }) => {
    // テストデータを準備
    await page.evaluate(() => {
      const testData = {
        todos: Array.from({ length: 300 }, (_, i) => ({
          id: `task-${i}`,
          title: `フィルターテストタスク ${i}`,
          description: `説明 ${i}`,
          completed: i % 3 === 0,
          priority: i % 3 === 0 ? 'high' : i % 3 === 1 ? 'medium' : 'low',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })),
        categories: [],
      };
      localStorage.setItem('todo-store', JSON.stringify(testData));
    });
    
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // フィルタリングパフォーマンステスト
    const filterStartTime = Date.now();
    
    await page.selectOption('[data-testid="priority-filter"]', 'high');
    
    // フィルター結果が表示されるまで待機
    await page.waitForTimeout(100);
    
    const filterEndTime = Date.now();
    const filterTime = filterEndTime - filterStartTime;
    
    // フィルタリングが300ms以内に完了することを確認
    expect(filterTime).toBeLessThan(300);
    
    // 正しい数のタスクが表示されることを確認
    const visibleTasks = await page.getByTestId('todo-item').count();
    expect(visibleTasks).toBe(100); // 300個中100個が高優先度
  });

  test('アニメーションパフォーマンス', async ({ page }) => {
    // アニメーションのフレームレートを測定
    const animationStartTime = Date.now();
    
    // タスクを追加してアニメーションをトリガー
    await page.getByRole('button', { name: /新しいタスク/ }).click();
    await page.fill('[data-testid="todo-title-input"]', 'アニメーションテストタスク');
    await page.getByRole('button', { name: /保存/ }).click();
    
    // アニメーション完了まで待機
    await page.waitForTimeout(500);
    
    const animationEndTime = Date.now();
    const animationTime = animationEndTime - animationStartTime;
    
    // アニメーションが1秒以内に完了することを確認
    expect(animationTime).toBeLessThan(1000);
    
    // フレームドロップの測定
    const frameDrops = await page.evaluate(() => {
      return new Promise((resolve) => {
        let frameCount = 0;
        let droppedFrames = 0;
        let lastTime = performance.now();
        
        function countFrames() {
          const currentTime = performance.now();
          const deltaTime = currentTime - lastTime;
          
          frameCount++;
          
          // 16.67ms (60fps) より大幅に遅い場合はドロップフレームとしてカウント
          if (deltaTime > 25) {
            droppedFrames++;
          }
          
          lastTime = currentTime;
          
          if (frameCount < 30) {
            requestAnimationFrame(countFrames);
          } else {
            resolve(droppedFrames / frameCount);
          }
        }
        
        requestAnimationFrame(countFrames);
      });
    });
    
    // フレームドロップ率が10%以下であることを確認
    expect(frameDrops).toBeLessThan(0.1);
  });

  test('メモリ使用量', async ({ page }) => {
    // 初期メモリ使用量を測定
    const initialMemory = await page.evaluate(() => {
      return (performance as any).memory?.usedJSHeapSize || 0;
    });
    
    // 大量のタスクを作成
    for (let i = 1; i <= 50; i++) {
      await page.getByRole('button', { name: /新しいタスク/ }).click();
      await page.fill('[data-testid="todo-title-input"]', `メモリテストタスク ${i}`);
      await page.getByRole('button', { name: /保存/ }).click();
      await page.waitForTimeout(50);
    }
    
    // 最終メモリ使用量を測定
    const finalMemory = await page.evaluate(() => {
      return (performance as any).memory?.usedJSHeapSize || 0;
    });
    
    const memoryIncrease = finalMemory - initialMemory;
    
    // メモリ増加量が合理的な範囲内であることを確認（10MB以下）
    expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024);
    
    console.log(`Memory increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)} MB`);
  });

  test('ネットワークパフォーマンス', async ({ page }) => {
    // ネットワーク要求を監視
    const networkRequests: string[] = [];
    
    page.on('request', (request) => {
      networkRequests.push(request.url());
    });
    
    await page.goto('/todo-app');
    await page.waitForLoadState('networkidle');
    
    // 不要なネットワーク要求がないことを確認
    const unnecessaryRequests = networkRequests.filter(url => 
      url.includes('analytics') || 
      url.includes('tracking') || 
      url.includes('ads')
    );
    
    expect(unnecessaryRequests).toHaveLength(0);
    
    // 静的リソースの数が合理的であることを確認
    const staticResources = networkRequests.filter(url => 
      url.includes('.js') || 
      url.includes('.css') || 
      url.includes('.png') || 
      url.includes('.svg')
    );
    
    // 静的リソースが20個以下であることを確認
    expect(staticResources.length).toBeLessThan(20);
  });

  test('バンドルサイズ', async ({ page }) => {
    // JavaScript バンドルサイズを測定
    const bundleSize = await page.evaluate(() => {
      const scripts = Array.from(document.querySelectorAll('script[src]'));
      return Promise.all(
        scripts.map(async (script) => {
          const src = (script as HTMLScriptElement).src;
          if (src.includes('/_next/static/')) {
            try {
              const response = await fetch(src);
              const text = await response.text();
              return text.length;
            } catch {
              return 0;
            }
          }
          return 0;
        })
      ).then(sizes => sizes.reduce((total, size) => total + size, 0));
    });
    
    // バンドルサイズが1MB以下であることを確認
    expect(bundleSize).toBeLessThan(1024 * 1024);
    
    console.log(`Bundle size: ${(bundleSize / 1024).toFixed(2)} KB`);
  });

  test('レスポンシブパフォーマンス', async ({ page }) => {
    const viewports = [
      { width: 375, height: 667, name: 'Mobile' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 1920, height: 1080, name: 'Desktop' },
    ];
    
    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      
      const startTime = Date.now();
      await page.reload();
      await page.waitForLoadState('networkidle');
      const endTime = Date.now();
      
      const loadTime = endTime - startTime;
      
      // 各ビューポートで3秒以内に読み込まれることを確認
      expect(loadTime).toBeLessThan(3000);
      
      console.log(`${viewport.name} load time: ${loadTime}ms`);
    }
  });
});