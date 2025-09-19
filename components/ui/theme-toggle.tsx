/**
 * テーマ切り替えコンポーネント
 * ダークモード/ライトモード/システム設定の切り替え
 * 要件: 3.3
 */

'use client';

import React from 'react';
import { useThemeStore } from '../../lib/theme-store';
import { Theme } from '../../lib/types';
import { animateThemeTransition } from '../../lib/theme-store';

// アイコンコンポーネント
const SunIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="12" cy="12" r="5" />
    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
  </svg>
);

const MoonIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const SystemIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);

interface ThemeToggleProps {
  variant?: 'button' | 'dropdown';
  className?: string;
}

/**
 * シンプルなテーマ切り替えボタン
 */
export const ThemeToggleButton: React.FC<ThemeToggleProps> = ({ 
  className = '' 
}) => {
  const { theme, resolvedTheme, toggleTheme } = useThemeStore();

  const handleToggle = () => {
    animateThemeTransition();
    toggleTheme();
  };

  const getIcon = () => {
    if (theme === 'system') {
      return <SystemIcon className="h-4 w-4" />;
    }
    return resolvedTheme === 'light' ? (
      <SunIcon className="h-4 w-4" />
    ) : (
      <MoonIcon className="h-4 w-4" />
    );
  };

  return (
    <button
      onClick={handleToggle}
      className={`
        inline-flex items-center justify-center rounded-md p-2
        bg-secondary hover:bg-accent
        text-secondary-foreground hover:text-accent-foreground
        transition-colors duration-200
        focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
        ${className}
      `}
      aria-label="テーマを切り替え"
      title={`現在のテーマ: ${theme === 'system' ? 'システム設定' : theme === 'light' ? 'ライト' : 'ダーク'}`}
    >
      {getIcon()}
    </button>
  );
};

/**
 * ドロップダウン付きのテーマ選択コンポーネント
 */
export const ThemeSelector: React.FC<ThemeToggleProps> = ({ 
  className = '' 
}) => {
  const { theme, setTheme } = useThemeStore();
  const [isOpen, setIsOpen] = React.useState(false);

  const themes: { value: Theme; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: 'ライト', icon: <SunIcon className="h-4 w-4" /> },
    { value: 'dark', label: 'ダーク', icon: <MoonIcon className="h-4 w-4" /> },
    { value: 'system', label: 'システム', icon: <SystemIcon className="h-4 w-4" /> },
  ];

  const currentTheme = themes.find(t => t.value === theme);

  const handleThemeSelect = (newTheme: Theme) => {
    animateThemeTransition();
    setTheme(newTheme);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="
          inline-flex items-center justify-center gap-2 rounded-md px-3 py-2
          bg-secondary hover:bg-accent
          text-secondary-foreground hover:text-accent-foreground
          transition-colors duration-200
          focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
        "
        aria-label="テーマを選択"
        aria-expanded={isOpen}
      >
        {currentTheme?.icon}
        <span className="text-sm">{currentTheme?.label}</span>
        <svg
          className={`h-4 w-4 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          {/* オーバーレイ */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          
          {/* ドロップダウンメニュー */}
          <div className="
            absolute right-0 top-full mt-1 z-20
            min-w-[120px] rounded-md border bg-popover p-1 shadow-md
            animate-in fade-in-0 zoom-in-95
          ">
            {themes.map((themeOption) => (
              <button
                key={themeOption.value}
                onClick={() => handleThemeSelect(themeOption.value)}
                className={`
                  w-full flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm
                  hover:bg-accent hover:text-accent-foreground
                  transition-colors duration-150
                  ${theme === themeOption.value ? 'bg-accent text-accent-foreground' : ''}
                `}
              >
                {themeOption.icon}
                <span>{themeOption.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

/**
 * デフォルトエクスポート（ボタン版）
 */
export const ThemeToggle = ThemeToggleButton;