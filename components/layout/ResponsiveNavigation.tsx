/**
 * レスポンシブナビゲーションコンポーネント
 * モバイル、タブレット、デスクトップに対応したナビゲーション
 * 要件: 3.4 - モバイル用のナビゲーション実装
 */

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { Button } from '../ui/button';
import { useBreakpoint } from './MobileLayout';

export interface NavigationItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  description?: string;
}

export interface ResponsiveNavigationProps {
  items: NavigationItem[];
  className?: string;
}

/**
 * モバイル用ボトムナビゲーション
 */
const MobileBottomNavigation: React.FC<{ items: NavigationItem[] }> = ({ items }) => {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 safe-area-inset-bottom">
      <div className="flex items-center justify-around px-2 py-2">
        {items.slice(0, 5).map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex flex-col items-center justify-center px-2 py-2 rounded-lg transition-colors min-w-0 flex-1',
                isActive
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800'
              )}
            >
              <div className="w-6 h-6 mb-1 flex items-center justify-center">
                {item.icon}
              </div>
              <span className="text-xs font-medium truncate max-w-full">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

/**
 * タブレット用サイドナビゲーション
 */
const TabletSideNavigation: React.FC<{ items: NavigationItem[] }> = ({ items }) => {
  const pathname = usePathname();

  return (
    <nav className="fixed left-0 top-0 bottom-0 w-20 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 z-40 safe-area-inset-left">
      <div className="flex flex-col items-center py-4 space-y-4">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex flex-col items-center justify-center w-16 h-16 rounded-lg transition-colors',
                isActive
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800'
              )}
              title={item.label}
            >
              <div className="w-6 h-6 mb-1">
                {item.icon}
              </div>
              <span className="text-xs font-medium text-center leading-tight">
                {item.label.split(' ')[0]}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

/**
 * デスクトップ用ヘッダーナビゲーション
 */
const DesktopHeaderNavigation: React.FC<{ items: NavigationItem[] }> = ({ items }) => {
  const pathname = usePathname();

  return (
    <nav className="flex items-center space-x-1">
      {items.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-lg transition-colors font-medium',
              isActive
                ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800'
            )}
          >
            <div className="w-5 h-5">
              {item.icon}
            </div>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

/**
 * メインのレスポンシブナビゲーションコンポーネント
 */
export const ResponsiveNavigation: React.FC<ResponsiveNavigationProps> = ({
  items,
  className
}) => {
  const { isMobile, isTablet, isDesktop } = useBreakpoint();

  if (isMobile) {
    return <MobileBottomNavigation items={items} />;
  }

  if (isTablet) {
    return <TabletSideNavigation items={items} />;
  }

  if (isDesktop) {
    return (
      <div className={className}>
        <DesktopHeaderNavigation items={items} />
      </div>
    );
  }

  return null;
};

/**
 * ナビゲーションアイテムの定義
 */
export const defaultNavigationItems: NavigationItem[] = [
  {
    href: '/',
    label: 'ホーム',
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-full h-full">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
    description: 'コンポーネントデモ'
  },
  {
    href: '/todo-app',
    label: 'Todoアプリ',
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-full h-full">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
    description: '完全版Todoアプリ'
  },
  {
    href: '/filter-demo',
    label: 'フィルター',
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-full h-full">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
      </svg>
    ),
    description: 'フィルター機能デモ'
  },
  {
    href: '/theme-demo',
    label: 'テーマ',
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-full h-full">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4 4 4 0 004-4V5z" />
      </svg>
    ),
    description: 'テーマ切り替えデモ'
  },
  {
    href: '/category-demo',
    label: 'カテゴリ',
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-full h-full">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ),
    description: 'カテゴリ管理デモ'
  }
];

ResponsiveNavigation.displayName = 'ResponsiveNavigation';