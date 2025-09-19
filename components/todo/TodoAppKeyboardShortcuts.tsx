/**
 * Todoアプリ用キーボードショートカット統合コンポーネント
 * 要件: 6.2 - キーボードナビゲーション対応
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useKeyboardShortcuts, createGlobalShortcuts } from '../../hooks/useKeyboardShortcuts';
import { KeyboardShortcutsHelp } from '../ui/keyboard-shortcuts-help';
import { useAccessibility } from '../providers/accessibility-provider';

interface TodoAppKeyboardShortcutsProps {
  onNewTask?: () => void;
  onSearch?: () => void;
  onToggleTheme?: () => void;
  onFocusFirstTask?: () => void;
  onFocusLastTask?: () => void;
  onSelectAll?: () => void;
  onDeleteSelected?: () => void;
  searchInputRef?: React.RefObject<HTMLInputElement>;
  taskListRef?: React.RefObject<HTMLElement>;
}

/**
 * Todoアプリのキーボードショートカット管理
 */
export const TodoAppKeyboardShortcuts: React.FC<TodoAppKeyboardShortcutsProps> = ({
  onNewTask,
  onSearch,
  onToggleTheme,
  onFocusFirstTask,
  onFocusLastTask,
  onSelectAll,
  onDeleteSelected,
  searchInputRef,
  taskListRef
}) => {
  const [showHelp, setShowHelp] = useState(false);
  const { announceMessage } = useAccessibility();

  // 検索フォーカス処理
  const handleSearch = useCallback(() => {
    if (searchInputRef?.current) {
      searchInputRef.current.focus();
      searchInputRef.current.select();
      announceMessage('検索バーにフォーカスしました');
    } else if (onSearch) {
      onSearch();
    }
  }, [searchInputRef, onSearch, announceMessage]);

  // タスクフォーカス処理
  const handleFocusFirstTask = useCallback(() => {
    if (taskListRef?.current) {
      const firstTask = taskListRef.current.querySelector('[role="listitem"]') as HTMLElement;
      if (firstTask) {
        firstTask.focus();
        announceMessage('最初のタスクにフォーカスしました');
      }
    } else if (onFocusFirstTask) {
      onFocusFirstTask();
    }
  }, [taskListRef, onFocusFirstTask, announceMessage]);

  const handleFocusLastTask = useCallback(() => {
    if (taskListRef?.current) {
      const tasks = taskListRef.current.querySelectorAll('[role="listitem"]');
      const lastTask = tasks[tasks.length - 1] as HTMLElement;
      if (lastTask) {
        lastTask.focus();
        announceMessage('最後のタスクにフォーカスしました');
      }
    } else if (onFocusLastTask) {
      onFocusLastTask();
    }
  }, [taskListRef, onFocusLastTask, announceMessage]);

  // 新規タスク作成処理
  const handleNewTask = useCallback(() => {
    if (onNewTask) {
      onNewTask();
      announceMessage('新しいタスクの作成を開始しました');
    }
  }, [onNewTask, announceMessage]);

  // テーマ切り替え処理
  const handleToggleTheme = useCallback(() => {
    if (onToggleTheme) {
      onToggleTheme();
      announceMessage('テーマを切り替えました');
    }
  }, [onToggleTheme, announceMessage]);

  // ヘルプ表示処理
  const handleShowHelp = useCallback(() => {
    setShowHelp(true);
    announceMessage('キーボードショートカットヘルプを表示しました');
  }, [announceMessage]);

  // 全選択処理
  const handleSelectAll = useCallback(() => {
    if (onSelectAll) {
      onSelectAll();
      announceMessage('すべてのタスクを選択しました');
    }
  }, [onSelectAll, announceMessage]);

  // 選択削除処理
  const handleDeleteSelected = useCallback(() => {
    if (onDeleteSelected) {
      onDeleteSelected();
      announceMessage('選択したタスクを削除しました');
    }
  }, [onDeleteSelected, announceMessage]);

  // グローバルショートカットの設定
  const globalShortcuts = createGlobalShortcuts({
    newTask: handleNewTask,
    search: handleSearch,
    toggleTheme: handleToggleTheme,
    showHelp: handleShowHelp,
    focusFirstTask: handleFocusFirstTask,
    focusLastTask: handleFocusLastTask,
    selectAll: handleSelectAll,
    deleteSelected: handleDeleteSelected
  });

  // 追加のカスタムショートカット
  const customShortcuts = [
    {
      key: 'Escape',
      action: () => {
        // フォーカスをメインコンテンツに戻す
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
          mainContent.focus();
          announceMessage('メインコンテンツにフォーカスを戻しました');
        }
      },
      description: 'メインコンテンツにフォーカスを戻す'
    },
    {
      key: 'j',
      action: () => {
        // 次のタスクにフォーカス
        const activeElement = document.activeElement as HTMLElement;
        if (activeElement?.getAttribute('role') === 'listitem') {
          const nextTask = activeElement.nextElementSibling as HTMLElement;
          if (nextTask) {
            nextTask.focus();
            announceMessage('次のタスクにフォーカスしました');
          }
        }
      },
      description: '次のタスクにフォーカス'
    },
    {
      key: 'k',
      action: () => {
        // 前のタスクにフォーカス
        const activeElement = document.activeElement as HTMLElement;
        if (activeElement?.getAttribute('role') === 'listitem') {
          const prevTask = activeElement.previousElementSibling as HTMLElement;
          if (prevTask) {
            prevTask.focus();
            announceMessage('前のタスクにフォーカスしました');
          }
        }
      },
      description: '前のタスクにフォーカス'
    },
    {
      key: 'r',
      ctrlKey: true,
      action: () => {
        // ページリロード（データ再読み込み）
        window.location.reload();
      },
      description: 'ページを再読み込み'
    }
  ];

  const allShortcuts = [...globalShortcuts, ...customShortcuts];

  // キーボードショートカットの有効化
  useKeyboardShortcuts({
    shortcuts: allShortcuts,
    enabled: true
  });

  // ページ読み込み時のアナウンス
  useEffect(() => {
    const timer = setTimeout(() => {
      announceMessage('Todoアプリが読み込まれました。?キーでキーボードショートカットヘルプを表示できます。');
    }, 1000);

    return () => clearTimeout(timer);
  }, [announceMessage]);

  return (
    <>
      {/* キーボードショートカットヘルプモーダル */}
      <KeyboardShortcutsHelp
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
        shortcuts={allShortcuts}
        title="Todoアプリ キーボードショートカット"
      />
    </>
  );
};

/**
 * キーボードショートカットのクイックガイド
 */
export const KeyboardShortcutsQuickGuide: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  if (!isVisible) {
    return (
      <button
        onClick={toggleVisibility}
        className="fixed bottom-4 right-4 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 z-50"
        aria-label="キーボードショートカットガイドを表示"
        title="キーボードショートカット"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 max-w-sm z-50">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-gray-900 dark:text-gray-100">
          よく使うショートカット
        </h4>
        <button
          onClick={toggleVisibility}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          aria-label="ガイドを閉じる"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">新規タスク</span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl+N</kbd>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">検索</span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl+F</kbd>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">次のタスク</span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">J</kbd>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">前のタスク</span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">K</kbd>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">ヘルプ</span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">?</kbd>
        </div>
      </div>
    </div>
  );
};