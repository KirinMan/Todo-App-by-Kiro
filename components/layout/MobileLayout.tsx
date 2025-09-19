/**
 * モバイル対応レイアウトコンポーネント
 * モバイルファーストのレスポンシブデザインとナビゲーション
 * 要件: 3.4 - レスポンシブデザインとモバイル対応
 */

import React, { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { Button } from '../ui/button';
import { ThemeToggleButton } from '../ui/theme-toggle';
import { ResponsiveNavigation, defaultNavigationItems } from './ResponsiveNavigation';

export interface MobileLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBack?: () => void;
  actions?: React.ReactNode;
  className?: string;
  showNavigation?: boolean;
}

/**
 * モバイル用ヘッダーコンポーネント
 */
interface MobileHeaderProps {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBack?: () => void;
  actions?: React.ReactNode;
  onMenuToggle: () => void;
  isMenuOpen: boolean;
}

const MobileHeader: React.FC<MobileHeaderProps> = ({
  title,
  subtitle,
  showBackButton,
  onBack,
  actions,
  onMenuToggle,
  isMenuOpen
}) => {
  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex items-center justify-between px-4 py-3">
        {/* 左側: 戻るボタンまたはメニューボタン */}
        <div className="flex items-center gap-2">
          {showBackButton ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="p-2"
              aria-label="戻る"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={onMenuToggle}
              className="p-2 md:hidden"
              aria-label={isMenuOpen ? 'メニューを閉じる' : 'メニューを開く'}
            >
              {isMenuOpen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </Button>
          )}
        </div>

        {/* 中央: タイトル */}
        <div className="flex-1 text-center px-4">
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {subtitle}
            </p>
          )}
        </div>

        {/* 右側: アクションボタン */}
        <div className="flex items-center gap-1">
          {actions}
          <ThemeToggleButton size="sm" />
        </div>
      </div>
    </header>
  );
};

/**
 * モバイル用サイドメニューコンポーネント
 */
interface MobileSideMenuProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const MobileSideMenu: React.FC<MobileSideMenuProps> = ({
  isOpen,
  onClose,
  children
}) => {
  // メニューが開いているときはスクロールを無効化
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {/* オーバーレイ */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* サイドメニュー */}
      <div
        className={clsx(
          'fixed top-0 left-0 z-50 h-full w-80 max-w-[85vw] bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out md:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* メニューヘッダー */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              メニュー
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="p-2"
              aria-label="メニューを閉じる"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Button>
          </div>

          {/* メニューコンテンツ */}
          <div className="flex-1 overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </>
  );
};

/**
 * レスポンシブブレークポイントフック
 */
export const useBreakpoint = () => {
  const [breakpoint, setBreakpoint] = useState<'sm' | 'md' | 'lg' | 'xl'>('sm');

  useEffect(() => {
    const updateBreakpoint = () => {
      const width = window.innerWidth;
      if (width >= 1280) {
        setBreakpoint('xl');
      } else if (width >= 1024) {
        setBreakpoint('lg');
      } else if (width >= 768) {
        setBreakpoint('md');
      } else {
        setBreakpoint('sm');
      }
    };

    updateBreakpoint();
    window.addEventListener('resize', updateBreakpoint);
    return () => window.removeEventListener('resize', updateBreakpoint);
  }, []);

  return {
    breakpoint,
    isMobile: breakpoint === 'sm',
    isTablet: breakpoint === 'md',
    isDesktop: breakpoint === 'lg' || breakpoint === 'xl',
  };
};

/**
 * メインのモバイルレイアウトコンポーネント
 */
export const MobileLayout: React.FC<MobileLayoutProps> = ({
  children,
  title = 'Ultimate Todo App',
  subtitle,
  showBackButton = false,
  onBack,
  actions,
  className,
  showNavigation = true
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isMobile, isTablet } = useBreakpoint();

  const handleMenuToggle = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleMenuClose = () => {
    setIsMenuOpen(false);
  };

  return (
    <div className={clsx('min-h-screen bg-gray-50 dark:bg-gray-900', className)}>
      {/* レスポンシブナビゲーション */}
      {showNavigation && (
        <ResponsiveNavigation 
          items={defaultNavigationItems}
          className={!isMobile && !isTablet ? "bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm" : ""}
        />
      )}

      {/* モバイル用ヘッダー */}
      {isMobile && (
        <MobileHeader
          title={title}
          subtitle={subtitle}
          showBackButton={showBackButton}
          onBack={onBack}
          actions={actions}
          onMenuToggle={handleMenuToggle}
          isMenuOpen={isMenuOpen}
        />
      )}

      {/* デスクトップ用ヘッダー */}
      {!isMobile && !isTablet && (
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                {showBackButton && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onBack}
                    className="p-2"
                    aria-label="戻る"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </Button>
                )}
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {showNavigation && <ResponsiveNavigation items={defaultNavigationItems} />}
                {actions}
                <ThemeToggleButton />
              </div>
            </div>
          </div>
        </header>
      )}

      {/* タブレット用ヘッダー */}
      {isTablet && (
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm ml-20">
          <div className="px-4 sm:px-6">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                {showBackButton && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onBack}
                    className="p-2"
                    aria-label="戻る"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </Button>
                )}
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {actions}
                <ThemeToggleButton />
              </div>
            </div>
          </div>
        </header>
      )}

      {/* サイドメニュー（モバイルのみ） */}
      <MobileSideMenu isOpen={isMenuOpen} onClose={handleMenuClose}>
        <nav className="p-4 space-y-2">
          {defaultNavigationItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              onClick={handleMenuClose}
            >
              <div className="w-5 h-5">
                {item.icon}
              </div>
              <div>
                <div className="font-medium">{item.label}</div>
                {item.description && (
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {item.description}
                  </div>
                )}
              </div>
            </a>
          ))}
        </nav>
      </MobileSideMenu>

      {/* メインコンテンツ */}
      <main className={clsx(
        'flex-1',
        isMobile ? 'px-4 py-4 pb-20' : isTablet ? 'ml-20 px-4 py-4' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'
      )}>
        {children}
      </main>
    </div>
  );
};

MobileLayout.displayName = 'MobileLayout';