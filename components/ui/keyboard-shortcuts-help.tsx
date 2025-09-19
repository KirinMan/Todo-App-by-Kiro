/**
 * キーボードショートカットヘルプコンポーネント
 * 要件: 6.2 - キーボードナビゲーション対応
 */

import React, { useState, useEffect } from 'react';
import { Modal } from './modal';
import { Button } from './button';
import { formatShortcutKey, KeyboardShortcut } from '../../hooks/useKeyboardShortcuts';
import { createAriaAttributes } from '../../lib/accessibility-utils';

export interface KeyboardShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
  shortcuts: KeyboardShortcut[];
  title?: string;
}

interface ShortcutCategory {
  name: string;
  shortcuts: KeyboardShortcut[];
}

/**
 * キーボードショートカットのヘルプモーダル
 */
export const KeyboardShortcutsHelp: React.FC<KeyboardShortcutsHelpProps> = ({
  isOpen,
  onClose,
  shortcuts,
  title = 'キーボードショートカット'
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // ショートカットをカテゴリ別に分類
  const categorizeShortcuts = (shortcuts: KeyboardShortcut[]): ShortcutCategory[] => {
    const categories: ShortcutCategory[] = [
      { name: '基本操作', shortcuts: [] },
      { name: 'ナビゲーション', shortcuts: [] },
      { name: 'タスク操作', shortcuts: [] },
      { name: 'その他', shortcuts: [] }
    ];

    shortcuts.forEach(shortcut => {
      const description = shortcut.description.toLowerCase();
      
      if (description.includes('作成') || description.includes('保存') || description.includes('削除')) {
        categories[0].shortcuts.push(shortcut);
      } else if (description.includes('フォーカス') || description.includes('移動') || description.includes('選択')) {
        categories[1].shortcuts.push(shortcut);
      } else if (description.includes('タスク') || description.includes('完了') || description.includes('編集')) {
        categories[2].shortcuts.push(shortcut);
      } else {
        categories[3].shortcuts.push(shortcut);
      }
    });

    return categories.filter(category => category.shortcuts.length > 0);
  };

  // 検索フィルタリング
  const filteredShortcuts = shortcuts.filter(shortcut =>
    shortcut.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    formatShortcutKey(shortcut).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categories = categorizeShortcuts(filteredShortcuts);

  // モーダルが開いたときに検索をクリア
  useEffect(() => {
    if (isOpen) {
      setSearchTerm('');
    }
  }, [isOpen]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="lg"
      closeOnEscape={true}
      closeOnOverlayClick={true}
    >
      <div className="space-y-6">
        {/* 検索バー */}
        <div className="relative">
          <label htmlFor="shortcut-search" className="sr-only">
            ショートカットを検索
          </label>
          <input
            id="shortcut-search"
            type="text"
            placeholder="ショートカットを検索..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            {...createAriaAttributes({
              describedBy: 'search-help',
              live: 'polite'
            })}
          />
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <p id="search-help" className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            キーの組み合わせや機能名で検索できます
          </p>
        </div>

        {/* 結果の表示 */}
        {searchTerm && (
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {filteredShortcuts.length}件のショートカットが見つかりました
          </div>
        )}

        {/* ショートカットリスト */}
        <div className="space-y-6 max-h-96 overflow-y-auto">
          {categories.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <svg
                className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 20a7.962 7.962 0 01-5-1.709M15 11V9a6 6 0 00-12 0v2"
                />
              </svg>
              <p>該当するショートカットが見つかりませんでした</p>
            </div>
          ) : (
            categories.map((category, categoryIndex) => (
              <div key={category.name} className="space-y-3">
                <h3 
                  className="text-lg font-semibold text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2"
                  {...createAriaAttributes({
                    level: 3,
                    posInSet: categoryIndex + 1,
                    setSize: categories.length
                  })}
                >
                  {category.name}
                </h3>
                <div className="space-y-2">
                  {category.shortcuts.map((shortcut, index) => (
                    <div
                      key={`${category.name}-${index}`}
                      className="flex items-center justify-between py-2 px-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      {...createAriaAttributes({
                        posInSet: index + 1,
                        setSize: category.shortcuts.length
                      })}
                    >
                      <span className="text-gray-900 dark:text-gray-100 flex-1">
                        {shortcut.description}
                      </span>
                      <kbd className="inline-flex items-center px-2 py-1 text-xs font-mono text-gray-600 bg-white border border-gray-200 rounded dark:text-gray-300 dark:bg-gray-900 dark:border-gray-600">
                        {formatShortcutKey(shortcut)}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* フッター */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              <p>
                <kbd className="px-1 py-0.5 text-xs bg-gray-100 border border-gray-300 rounded dark:bg-gray-800 dark:border-gray-600">
                  ?
                </kbd>
                {' '}キーでこのヘルプを表示
              </p>
            </div>
            <Button
              onClick={onClose}
              variant="primary"
              autoFocus
              {...createAriaAttributes({
                label: 'ヘルプを閉じる'
              })}
            >
              閉じる
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

/**
 * キーボードショートカットのクイックリファレンス
 */
export interface QuickReferenceProps {
  shortcuts: KeyboardShortcut[];
  maxItems?: number;
  className?: string;
}

export const QuickReference: React.FC<QuickReferenceProps> = ({
  shortcuts,
  maxItems = 5,
  className = ''
}) => {
  const topShortcuts = shortcuts.slice(0, maxItems);

  return (
    <div 
      className={`bg-gray-50 dark:bg-gray-800 rounded-lg p-4 ${className}`}
      {...createAriaAttributes({
        label: 'よく使うキーボードショートカット',
        live: 'polite'
      })}
    >
      <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
        よく使うショートカット
      </h4>
      <div className="space-y-2">
        {topShortcuts.map((shortcut, index) => (
          <div
            key={index}
            className="flex items-center justify-between text-sm"
            {...createAriaAttributes({
              posInSet: index + 1,
              setSize: topShortcuts.length
            })}
          >
            <span className="text-gray-700 dark:text-gray-300 truncate flex-1 mr-2">
              {shortcut.description}
            </span>
            <kbd className="px-1.5 py-0.5 text-xs font-mono text-gray-600 bg-white border border-gray-200 rounded dark:text-gray-300 dark:bg-gray-900 dark:border-gray-600 whitespace-nowrap">
              {formatShortcutKey(shortcut)}
            </kbd>
          </div>
        ))}
      </div>
      {shortcuts.length > maxItems && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
          他 {shortcuts.length - maxItems} 個のショートカットがあります
        </p>
      )}
    </div>
  );
};