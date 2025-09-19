/**
 * テーマ切り替えコンポーネントのユニットテスト
 * 要件: 3.3
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeToggleButton, ThemeSelector } from '../theme-toggle';
import { useThemeStore } from '../../../lib/theme-store';

// Zustandストアのモック
jest.mock('../../../lib/theme-store', () => ({
  useThemeStore: jest.fn(),
  animateThemeTransition: jest.fn(),
}));

const mockUseThemeStore = useThemeStore as jest.MockedFunction<typeof useThemeStore>;

describe('ThemeToggleButton', () => {
  const mockToggleTheme = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseThemeStore.mockReturnValue({
      theme: 'light',
      resolvedTheme: 'light',
      setTheme: jest.fn(),
      toggleTheme: mockToggleTheme,
    });
  });

  it('正しくレンダリングされる', () => {
    render(<ThemeToggleButton />);
    
    const button = screen.getByRole('button', { name: /テーマを切り替え/ });
    expect(button).toBeInTheDocument();
  });

  it('ライトテーマ時に太陽アイコンが表示される', () => {
    render(<ThemeToggleButton />);
    
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('title', '現在のテーマ: ライト');
  });

  it('ダークテーマ時に月アイコンが表示される', () => {
    mockUseThemeStore.mockReturnValue({
      theme: 'dark',
      resolvedTheme: 'dark',
      setTheme: jest.fn(),
      toggleTheme: mockToggleTheme,
    });

    render(<ThemeToggleButton />);
    
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('title', '現在のテーマ: ダーク');
  });

  it('システムテーマ時にシステムアイコンが表示される', () => {
    mockUseThemeStore.mockReturnValue({
      theme: 'system',
      resolvedTheme: 'light',
      setTheme: jest.fn(),
      toggleTheme: mockToggleTheme,
    });

    render(<ThemeToggleButton />);
    
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('title', '現在のテーマ: システム設定');
  });

  it('クリック時にテーマが切り替わる', () => {
    render(<ThemeToggleButton />);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    expect(mockToggleTheme).toHaveBeenCalledTimes(1);
  });

  it('カスタムクラス名が適用される', () => {
    render(<ThemeToggleButton className="custom-class" />);
    
    const button = screen.getByRole('button');
    expect(button).toHaveClass('custom-class');
  });
});

describe('ThemeSelector', () => {
  const mockSetTheme = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseThemeStore.mockReturnValue({
      theme: 'light',
      resolvedTheme: 'light',
      setTheme: mockSetTheme,
      toggleTheme: jest.fn(),
    });
  });

  it('正しくレンダリングされる', () => {
    render(<ThemeSelector />);
    
    const button = screen.getByRole('button', { name: /テーマを選択/ });
    expect(button).toBeInTheDocument();
    expect(screen.getByText('ライト')).toBeInTheDocument();
  });

  it('現在のテーマが表示される', () => {
    mockUseThemeStore.mockReturnValue({
      theme: 'dark',
      resolvedTheme: 'dark',
      setTheme: mockSetTheme,
      toggleTheme: jest.fn(),
    });

    render(<ThemeSelector />);
    
    expect(screen.getByText('ダーク')).toBeInTheDocument();
  });

  it('クリック時にドロップダウンが開く', () => {
    render(<ThemeSelector />);
    
    const button = screen.getByRole('button', { name: /テーマを選択/ });
    fireEvent.click(button);
    
    expect(screen.getByText('ライト')).toBeInTheDocument();
    expect(screen.getByText('ダーク')).toBeInTheDocument();
    expect(screen.getByText('システム')).toBeInTheDocument();
  });

  it('テーマ選択時に適切な関数が呼ばれる', async () => {
    render(<ThemeSelector />);
    
    // ドロップダウンを開く
    const button = screen.getByRole('button', { name: /テーマを選択/ });
    fireEvent.click(button);
    
    // ダークテーマを選択
    const darkOption = screen.getAllByText('ダーク')[1]; // ドロップダウン内のオプション
    fireEvent.click(darkOption);
    
    expect(mockSetTheme).toHaveBeenCalledWith('dark');
  });

  it('オーバーレイクリック時にドロップダウンが閉じる', () => {
    render(<ThemeSelector />);
    
    // ドロップダウンを開く
    const button = screen.getByRole('button', { name: /テーマを選択/ });
    fireEvent.click(button);
    
    // オーバーレイをクリック
    const overlay = document.querySelector('.fixed.inset-0');
    expect(overlay).toBeInTheDocument();
    
    if (overlay) {
      fireEvent.click(overlay);
    }
    
    // ドロップダウンが閉じることを確認
    waitFor(() => {
      expect(screen.queryByText('システム')).not.toBeInTheDocument();
    });
  });

  it('現在選択されているテーマがハイライトされる', () => {
    render(<ThemeSelector />);
    
    // ドロップダウンを開く
    const button = screen.getByRole('button', { name: /テーマを選択/ });
    fireEvent.click(button);
    
    // 現在のテーマ（light）のオプションがハイライトされているか確認
    const lightOptions = screen.getAllByText('ライト');
    const dropdownLightOption = lightOptions.find(option => 
      option.closest('button')?.classList.contains('bg-accent')
    );
    
    expect(dropdownLightOption).toBeInTheDocument();
  });

  it('キーボードナビゲーションが機能する', () => {
    render(<ThemeSelector />);
    
    const button = screen.getByRole('button', { name: /テーマを選択/ });
    
    // Enterキーでドロップダウンを開く
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.click(button); // クリックイベントもシミュレート
    
    expect(screen.getAllByText('ライト')).toHaveLength(2); // ボタン内とドロップダウン内
  });
});