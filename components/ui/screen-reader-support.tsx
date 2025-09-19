/**
 * スクリーンリーダー対応コンポーネント
 * 要件: 6.3 - スクリーンリーダー対応の強化
 */

import React, { useEffect, useRef } from 'react';
import { createAriaAttributes, liveRegionManager } from '../../lib/accessibility-utils';

/**
 * スクリーンリーダー専用テキスト
 */
export interface ScreenReaderOnlyProps {
  children: React.ReactNode;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
}

export const ScreenReaderOnly: React.FC<ScreenReaderOnlyProps> = ({
  children,
  as: Component = 'span',
  className = ''
}) => {
  return (
    <Component
      className={`sr-only ${className}`}
      style={{
        position: 'absolute',
        width: '1px',
        height: '1px',
        padding: '0',
        margin: '-1px',
        overflow: 'hidden',
        clip: 'rect(0, 0, 0, 0)',
        whiteSpace: 'nowrap',
        border: '0'
      }}
    >
      {children}
    </Component>
  );
};

/**
 * ライブリージョンコンポーネント
 */
export interface LiveRegionProps {
  children: React.ReactNode;
  politeness?: 'polite' | 'assertive' | 'off';
  atomic?: boolean;
  relevant?: 'additions' | 'removals' | 'text' | 'all';
  busy?: boolean;
  id?: string;
  className?: string;
}

export const LiveRegion: React.FC<LiveRegionProps> = ({
  children,
  politeness = 'polite',
  atomic = true,
  relevant = 'all',
  busy = false,
  id,
  className = ''
}) => {
  return (
    <div
      id={id}
      className={className}
      {...createAriaAttributes({
        live: politeness,
        atomic,
        busy
      })}
      aria-relevant={relevant}
    >
      {children}
    </div>
  );
};

/**
 * アナウンスメントフック
 */
export const useAnnouncement = () => {
  const announce = (
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
    delay: number = 100
  ) => {
    setTimeout(() => {
      liveRegionManager.announce(message, 'announcements', politeness);
    }, delay);
  };

  const announceImmediate = (
    message: string,
    politeness: 'polite' | 'assertive' = 'assertive'
  ) => {
    liveRegionManager.announce(message, 'urgent', politeness);
  };

  const clear = () => {
    liveRegionManager.clear('announcements');
    liveRegionManager.clear('urgent');
  };

  return {
    announce,
    announceImmediate,
    clear
  };
};

/**
 * 進捗状況を読み上げるコンポーネント
 */
export interface ProgressAnnouncerProps {
  value: number;
  max: number;
  label?: string;
  announceInterval?: number;
  formatMessage?: (value: number, max: number, percentage: number) => string;
}

export const ProgressAnnouncer: React.FC<ProgressAnnouncerProps> = ({
  value,
  max,
  label = '進捗',
  announceInterval = 10,
  formatMessage = (value, max, percentage) => 
    `${label}: ${percentage}%完了 (${value}/${max})`
}) => {
  const previousPercentageRef = useRef<number>(0);
  const { announce } = useAnnouncement();

  useEffect(() => {
    const percentage = Math.round((value / max) * 100);
    const previousPercentage = previousPercentageRef.current;

    // 指定された間隔でアナウンス
    if (percentage - previousPercentage >= announceInterval || percentage === 100) {
      const message = formatMessage(value, max, percentage);
      announce(message, 'polite');
      previousPercentageRef.current = percentage;
    }
  }, [value, max, announceInterval, formatMessage, label, announce]);

  return null;
};

/**
 * フォーム検証エラーのアナウンサー
 */
export interface FormErrorAnnouncerProps {
  errors: Record<string, string>;
  fieldLabels?: Record<string, string>;
}

export const FormErrorAnnouncer: React.FC<FormErrorAnnouncerProps> = ({
  errors,
  fieldLabels = {}
}) => {
  const { announceImmediate } = useAnnouncement();
  const previousErrorsRef = useRef<Record<string, string>>({});

  useEffect(() => {
    const previousErrors = previousErrorsRef.current;
    const newErrors: string[] = [];

    Object.entries(errors).forEach(([field, error]) => {
      if (error && error !== previousErrors[field]) {
        const fieldLabel = fieldLabels[field] || field;
        newErrors.push(`${fieldLabel}: ${error}`);
      }
    });

    if (newErrors.length > 0) {
      const message = `フォームエラー: ${newErrors.join(', ')}`;
      announceImmediate(message);
    }

    previousErrorsRef.current = errors;
  }, [errors, fieldLabels, announceImmediate]);

  return null;
};

/**
 * ナビゲーション状態のアナウンサー
 */
export interface NavigationAnnouncerProps {
  currentPage: string;
  totalPages?: number;
  currentItem?: number;
  totalItems?: number;
  announceOnChange?: boolean;
}

export const NavigationAnnouncer: React.FC<NavigationAnnouncerProps> = ({
  currentPage,
  totalPages,
  currentItem,
  totalItems,
  announceOnChange = true
}) => {
  const { announce } = useAnnouncement();
  const previousPageRef = useRef<string>('');

  useEffect(() => {
    if (!announceOnChange) return;

    const previousPage = previousPageRef.current;
    if (currentPage !== previousPage && previousPage !== '') {
      let message = `${currentPage}に移動しました`;
      
      if (totalPages) {
        message += ` (${totalPages}ページ中)`;
      }
      
      if (currentItem && totalItems) {
        message += ` ${currentItem}/${totalItems}項目`;
      }
      
      announce(message, 'polite');
    }
    
    previousPageRef.current = currentPage;
  }, [currentPage, totalPages, currentItem, totalItems, announceOnChange, announce]);

  return null;
};

/**
 * 検索結果のアナウンサー
 */
export interface SearchResultAnnouncerProps {
  query: string;
  resultCount: number;
  isLoading?: boolean;
  announceDelay?: number;
}

export const SearchResultAnnouncer: React.FC<SearchResultAnnouncerProps> = ({
  query,
  resultCount,
  isLoading = false,
  announceDelay = 500
}) => {
  const { announce } = useAnnouncement();
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (isLoading) {
      announce('検索中...', 'polite');
      return;
    }

    if (query.trim()) {
      timeoutRef.current = setTimeout(() => {
        const message = resultCount === 0
          ? `「${query}」の検索結果は見つかりませんでした`
          : `「${query}」の検索結果: ${resultCount}件見つかりました`;
        
        announce(message, 'polite');
      }, announceDelay);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [query, resultCount, isLoading, announceDelay, announce]);

  return null;
};

/**
 * タスク操作のアナウンサー
 */
export interface TaskActionAnnouncerProps {
  action: 'created' | 'updated' | 'deleted' | 'completed' | 'uncompleted';
  taskTitle: string;
  additionalInfo?: string;
}

export const TaskActionAnnouncer: React.FC<TaskActionAnnouncerProps> = ({
  action,
  taskTitle,
  additionalInfo
}) => {
  const { announce } = useAnnouncement();

  useEffect(() => {
    const actionMessages = {
      created: '作成されました',
      updated: '更新されました',
      deleted: '削除されました',
      completed: '完了しました',
      uncompleted: '未完了に戻されました'
    };

    let message = `タスク「${taskTitle}」が${actionMessages[action]}`;
    
    if (additionalInfo) {
      message += ` ${additionalInfo}`;
    }

    announce(message, action === 'deleted' ? 'assertive' : 'polite');
  }, [action, taskTitle, additionalInfo, announce]);

  return null;
};

/**
 * キーボードナビゲーションのヘルプテキスト
 */
export interface KeyboardHelpTextProps {
  context: 'list' | 'form' | 'modal' | 'general';
  customInstructions?: string[];
}

export const KeyboardHelpText: React.FC<KeyboardHelpTextProps> = ({
  context,
  customInstructions = []
}) => {
  const getInstructions = (context: string): string[] => {
    const baseInstructions = [
      'Tabキーで次の要素に移動',
      'Shift+Tabで前の要素に移動',
      'Enterキーで選択または実行'
    ];

    const contextInstructions = {
      list: [
        '矢印キーでリスト内を移動',
        'Spaceキーでアイテムを選択',
        'Homeキーで最初のアイテムに移動',
        'Endキーで最後のアイテムに移動'
      ],
      form: [
        'Enterキーでフォームを送信',
        'Escapeキーで入力をキャンセル',
        '矢印キーでラジオボタンを選択'
      ],
      modal: [
        'Escapeキーでモーダルを閉じる',
        'Tabキーでモーダル内の要素を循環'
      ],
      general: [
        'Ctrl+Nで新規作成',
        'Ctrl+Fで検索',
        '?キーでヘルプを表示'
      ]
    };

    return [
      ...baseInstructions,
      ...(contextInstructions[context as keyof typeof contextInstructions] || []),
      ...customInstructions
    ];
  };

  const instructions = getInstructions(context);

  return (
    <ScreenReaderOnly>
      <div {...createAriaAttributes({ label: 'キーボード操作の説明' })}>
        キーボード操作: {instructions.join('、')}
      </div>
    </ScreenReaderOnly>
  );
};