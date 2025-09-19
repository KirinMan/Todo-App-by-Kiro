/**
 * 検索バーコンポーネント
 * リアルタイム検索機能を提供
 * 要件: 4.1 - リアルタイム検索機能
 */

import React, { useState, useCallback, useEffect } from 'react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { debounce } from '../../lib/utils';

export interface SearchBarProps {
  value: string;
  onSearch: (query: string) => void;
  placeholder?: string;
  className?: string;
  debounceMs?: number;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onSearch,
  placeholder = 'タスクを検索...',
  className,
  debounceMs = 300
}) => {
  const [localValue, setLocalValue] = useState(value);

  // デバウンスされた検索関数
  const debouncedSearch = useCallback(
    debounce((query: string) => {
      onSearch(query);
    }, debounceMs),
    [onSearch, debounceMs]
  );

  // 外部からの値の変更を反映
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // 入力値の変更処理
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    debouncedSearch(newValue);
  }, [debouncedSearch]);

  // クリアボタンの処理
  const handleClear = useCallback(() => {
    setLocalValue('');
    onSearch('');
  }, [onSearch]);

  // キーボードショートカット処理
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      handleClear();
    }
  }, [handleClear]);

  return (
    <div className={`relative ${className || ''}`}>
      <div className="relative">
        {/* 検索アイコン */}
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg
            className="h-4 w-4 text-gray-400"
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

        {/* 検索入力フィールド */}
        <Input
          type="text"
          value={localValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="pl-10 pr-10"
          aria-label="タスク検索"
        />

        {/* クリアボタン */}
        {localValue && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="h-6 w-6 p-0 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
              aria-label="検索をクリア"
            >
              <svg
                className="h-3 w-3 text-gray-400 hover:text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </Button>
          </div>
        )}
      </div>

      {/* 検索結果の件数表示（オプション） */}
      {localValue && (
        <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          "{localValue}" で検索中...
        </div>
      )}
    </div>
  );
};

SearchBar.displayName = 'SearchBar';