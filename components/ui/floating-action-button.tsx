/**
 * フローティングアクションボタンコンポーネント
 * モバイル用の固定位置アクションボタン
 * 要件: 3.4 - モバイル対応のUI要素
 */

import React from 'react';
import { clsx } from 'clsx';
import { Button } from './button';
import { useBreakpoint } from '../layout/MobileLayout';

export interface FloatingActionButtonProps {
  onClick: () => void;
  icon?: React.ReactNode;
  label?: string;
  className?: string;
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  disabled?: boolean;
  loading?: boolean;
}

const defaultIcon = (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onClick,
  icon = defaultIcon,
  label,
  className,
  position = 'bottom-right',
  size = 'lg',
  variant = 'primary',
  disabled = false,
  loading = false
}) => {
  const { isMobile } = useBreakpoint();

  // デスクトップでは通常のボタンとして表示
  if (!isMobile) {
    return (
      <Button
        onClick={onClick}
        disabled={disabled}
        size={size}
        variant={variant}
        className={clsx('flex items-center gap-2', className)}
      >
        {loading ? (
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current" />
        ) : (
          icon
        )}
        {label}
      </Button>
    );
  }

  // モバイルではフローティングボタンとして表示
  const positionClasses = {
    'bottom-right': 'bottom-20 right-4',
    'bottom-left': 'bottom-20 left-4',
    'bottom-center': 'bottom-20 left-1/2 transform -translate-x-1/2'
  };

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-14 h-14',
    lg: 'w-16 h-16'
  };

  const variantClasses = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25',
    secondary: 'bg-gray-600 hover:bg-gray-700 text-white shadow-gray-500/25',
    success: 'bg-green-600 hover:bg-green-700 text-white shadow-green-500/25',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-red-500/25'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={clsx(
        'fixed z-50 rounded-full shadow-lg transition-all duration-200 flex items-center justify-center',
        'hover:scale-110 active:scale-95',
        'focus:outline-none focus:ring-4 focus:ring-opacity-50',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100',
        positionClasses[position],
        sizeClasses[size],
        variantClasses[variant],
        variant === 'primary' && 'focus:ring-blue-500',
        variant === 'secondary' && 'focus:ring-gray-500',
        variant === 'success' && 'focus:ring-green-500',
        variant === 'danger' && 'focus:ring-red-500',
        className
      )}
      aria-label={label || 'アクション'}
    >
      {loading ? (
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-current" />
      ) : (
        <div className="w-6 h-6">
          {icon}
        </div>
      )}
    </button>
  );
};

/**
 * 拡張可能なフローティングアクションボタン
 * 複数のアクションを含むことができる
 */
export interface ExpandableFABProps {
  mainAction: {
    onClick: () => void;
    icon?: React.ReactNode;
    label?: string;
  };
  actions: Array<{
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
    variant?: 'primary' | 'secondary' | 'success' | 'danger';
  }>;
  className?: string;
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
}

export const ExpandableFloatingActionButton: React.FC<ExpandableFABProps> = ({
  mainAction,
  actions,
  className,
  position = 'bottom-right'
}) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const { isMobile } = useBreakpoint();

  // デスクトップでは通常のボタングループとして表示
  if (!isMobile) {
    return (
      <div className={clsx('flex items-center gap-2', className)}>
        {actions.map((action, index) => (
          <Button
            key={index}
            onClick={action.onClick}
            variant={action.variant || 'secondary'}
            size="sm"
            className="flex items-center gap-2"
          >
            {action.icon}
            {action.label}
          </Button>
        ))}
        <Button
          onClick={mainAction.onClick}
          size="md"
          className="flex items-center gap-2"
        >
          {mainAction.icon || defaultIcon}
          {mainAction.label}
        </Button>
      </div>
    );
  }

  const positionClasses = {
    'bottom-right': 'bottom-20 right-4',
    'bottom-left': 'bottom-20 left-4',
    'bottom-center': 'bottom-20 left-1/2 transform -translate-x-1/2'
  };

  const handleMainClick = () => {
    if (actions.length > 0) {
      setIsExpanded(!isExpanded);
    } else {
      mainAction.onClick();
    }
  };

  return (
    <div className={clsx('fixed z-50', positionClasses[position], className)}>
      {/* サブアクション */}
      {isExpanded && (
        <div className="absolute bottom-20 right-0 space-y-3 mb-2">
          {actions.map((action, index) => (
            <div
              key={index}
              className="flex items-center gap-3 animate-in slide-in-from-bottom-2 duration-200"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <span className="bg-gray-900 text-white text-sm px-3 py-1 rounded-lg shadow-lg whitespace-nowrap">
                {action.label}
              </span>
              <button
                onClick={() => {
                  action.onClick();
                  setIsExpanded(false);
                }}
                className={clsx(
                  'w-12 h-12 rounded-full shadow-lg transition-all duration-200 flex items-center justify-center',
                  'hover:scale-110 active:scale-95',
                  action.variant === 'success' && 'bg-green-600 hover:bg-green-700 text-white',
                  action.variant === 'danger' && 'bg-red-600 hover:bg-red-700 text-white',
                  action.variant === 'secondary' && 'bg-gray-600 hover:bg-gray-700 text-white',
                  (!action.variant || action.variant === 'primary') && 'bg-blue-600 hover:bg-blue-700 text-white'
                )}
              >
                <div className="w-5 h-5">
                  {action.icon}
                </div>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* オーバーレイ */}
      {isExpanded && (
        <div
          className="fixed inset-0 -z-10"
          onClick={() => setIsExpanded(false)}
        />
      )}

      {/* メインボタン */}
      <button
        onClick={handleMainClick}
        className={clsx(
          'w-16 h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-all duration-200 flex items-center justify-center',
          'hover:scale-110 active:scale-95',
          'focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50',
          isExpanded && 'rotate-45'
        )}
        aria-label={mainAction.label || 'メインアクション'}
      >
        <div className="w-6 h-6">
          {mainAction.icon || defaultIcon}
        </div>
      </button>
    </div>
  );
};

FloatingActionButton.displayName = 'FloatingActionButton';
ExpandableFloatingActionButton.displayName = 'ExpandableFloatingActionButton';