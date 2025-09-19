/**
 * 完了状態フィルターコンポーネント
 * 完了/未完了による絞り込み機能を提供
 * 要件: 4.4 - 完了状態フィルター機能
 */

import React from 'react';
import { Dropdown, DropdownOption } from '../ui/dropdown';
import { Badge } from '../ui/badge';

export interface CompletionFilterProps {
  value?: boolean;
  onSelect: (completed?: boolean) => void;
  className?: string;
  label?: string;
}

export const CompletionFilter: React.FC<CompletionFilterProps> = ({
  value,
  onSelect,
  className,
  label = '完了状態'
}) => {
  // 完了状態オプションの定義
  const completionOptions: DropdownOption[] = [
    { value: '', label: 'すべてのタスク' },
    { value: 'false', label: '未完了のタスク' },
    { value: 'true', label: '完了済みのタスク' }
  ];

  // 選択処理
  const handleSelect = (selectedValue: string) => {
    if (selectedValue === '') {
      onSelect(undefined);
    } else {
      onSelect(selectedValue === 'true');
    }
  };

  // 現在の値を文字列に変換
  const currentValue = value === undefined ? '' : value.toString();

  // 完了状態のバッジバリアント
  const getCompletionBadgeVariant = (completed: boolean) => {
    return completed ? 'success' : 'warning';
  };

  // 完了状態のラベル
  const getCompletionLabel = (completed: boolean) => {
    return completed ? '完了済み' : '未完了';
  };

  return (
    <div className={className}>
      <Dropdown
        label={label}
        options={completionOptions}
        value={currentValue}
        onSelect={handleSelect}
        placeholder="完了状態を選択"
      />
      
      {/* 選択中の完了状態を表示 */}
      {value !== undefined && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">選択中:</span>
          <Badge
            variant={getCompletionBadgeVariant(value)}
            size="sm"
          >
            <div className="flex items-center gap-1">
              {value ? (
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : (
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" strokeWidth="2" />
                </svg>
              )}
              {getCompletionLabel(value)}
            </div>
          </Badge>
        </div>
      )}
    </div>
  );
};

CompletionFilter.displayName = 'CompletionFilter';