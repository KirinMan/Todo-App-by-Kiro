/**
 * テーマ機能の統合テスト
 * 要件: 3.3
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '../../providers/theme-provider';
import { ThemeToggleButton } from '../theme-toggle';

// DOM環境のモック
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

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(() => mockMatchMedia(false)),
});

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

// テストコンポーネント
const TestApp = () => (
  <ThemeProvider>
    <div>
      <h1>Test App</h1>
      <ThemeToggleButton />
    </div>
  </ThemeProvider>
);

describe('Theme Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('テーマプロバイダーとテーマトグルボタンが正常に動作する', () => {
    render(<TestApp />);
    
    // コンポーネントがレンダリングされることを確認
    expect(screen.getByText('Test App')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /テーマを切り替え/ })).toBeInTheDocument();
  });

  it('テーマ切り替えボタンをクリックできる', () => {
    render(<TestApp />);
    
    const toggleButton = screen.getByRole('button', { name: /テーマを切り替え/ });
    
    // クリックしてもエラーが発生しないことを確認
    expect(() => {
      fireEvent.click(toggleButton);
    }).not.toThrow();
  });

  it('初期化時にDOMクラスが設定される', () => {
    render(<TestApp />);
    
    // 初期化時にDOMクラスが設定されることを確認
    expect(document.documentElement.classList.remove).toHaveBeenCalled();
    expect(document.documentElement.classList.add).toHaveBeenCalled();
  });
});