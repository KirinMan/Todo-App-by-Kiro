/**
 * テストユーティリティ
 * 要件: 全般的な品質保証 - テストヘルパー関数
 */

import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { ThemeProvider } from '../../components/providers/theme-provider';
import { ErrorProvider } from '../../components/providers/error-provider';
import { AccessibilityProvider } from '../../components/providers/accessibility-provider';

// プロバイダーラッパー
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <ErrorProvider>
      <ThemeProvider>
        <AccessibilityProvider>
          {children}
        </AccessibilityProvider>
      </ThemeProvider>
    </ErrorProvider>
  );
};

// カスタムレンダー関数
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

// テストデータファクトリー
export const createMockTodo = (overrides = {}) => ({
  id: 'test-todo-1',
  title: 'テストタスク',
  description: 'テスト用の説明',
  completed: false,
  priority: 'medium' as const,
  category: {
    id: 'test-category-1',
    name: 'テストカテゴリ',
    color: '#3B82F6',
  },
  dueDate: new Date('2024-12-31'),
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
});

export const createMockCategory = (overrides = {}) => ({
  id: 'test-category-1',
  name: 'テストカテゴリ',
  color: '#3B82F6',
  ...overrides,
});

// パフォーマンステストヘルパー
export const measurePerformance = async (fn: () => Promise<void> | void) => {
  const startTime = performance.now();
  await fn();
  const endTime = performance.now();
  return endTime - startTime;
};

// アクセシビリティテストヘルパー
export const checkAccessibility = (element: HTMLElement) => {
  // 基本的なアクセシビリティチェック
  const checks = {
    hasAriaLabel: element.hasAttribute('aria-label') || element.hasAttribute('aria-labelledby'),
    hasRole: element.hasAttribute('role') || element.tagName.toLowerCase() in ['button', 'input', 'select', 'textarea', 'a'],
    hasTabIndex: element.hasAttribute('tabindex') || element.tabIndex >= 0,
    isVisible: element.offsetParent !== null,
  };

  return checks;
};

// イベントシミュレーションヘルパー
export const simulateKeyboardEvent = (element: HTMLElement, key: string, options = {}) => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...options,
  });
  element.dispatchEvent(event);
  return event;
};

export const simulateMouseEvent = (element: HTMLElement, type: string, options = {}) => {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    ...options,
  });
  element.dispatchEvent(event);
  return event;
};

export const simulateTouchEvent = (element: HTMLElement, type: string, touches: Touch[]) => {
  const event = new TouchEvent(type, {
    touches,
    bubbles: true,
    cancelable: true,
  });
  element.dispatchEvent(event);
  return event;
};

// ストレージモックヘルパー
export const createStorageMock = () => {
  let store: Record<string, string> = {};

  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: jest.fn((index: number) => Object.keys(store)[index] || null),
  };
};

// 非同期テストヘルパー
export const waitForCondition = async (
  condition: () => boolean,
  timeout = 5000,
  interval = 100
) => {
  const startTime = Date.now();
  
  while (!condition() && Date.now() - startTime < timeout) {
    await new Promise(resolve => setTimeout(resolve, interval));
  }
  
  if (!condition()) {
    throw new Error(`Condition not met within ${timeout}ms`);
  }
};

// レスポンシブテストヘルパー
export const setViewport = (width: number, height: number) => {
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
  
  // リサイズイベントをトリガー
  window.dispatchEvent(new Event('resize'));
};

// エラーテストヘルパー
export const suppressConsoleError = () => {
  const originalError = console.error;
  console.error = jest.fn();
  
  return () => {
    console.error = originalError;
  };
};

// テストデータジェネレーター
export const generateTestTodos = (count: number) => {
  return Array.from({ length: count }, (_, index) => 
    createMockTodo({
      id: `test-todo-${index + 1}`,
      title: `テストタスク ${index + 1}`,
      description: `テスト用の説明 ${index + 1}`,
      completed: index % 2 === 0,
      priority: ['high', 'medium', 'low'][index % 3],
    })
  );
};

export const generateTestCategories = (count: number) => {
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
  
  return Array.from({ length: count }, (_, index) => 
    createMockCategory({
      id: `test-category-${index + 1}`,
      name: `テストカテゴリ ${index + 1}`,
      color: colors[index % colors.length],
    })
  );
};

// re-export everything
export * from '@testing-library/react';
export { customRender as render };