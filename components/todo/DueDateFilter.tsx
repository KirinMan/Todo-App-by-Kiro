/**
 * 期限フィルターコンポーネント
 * 期限による絞り込み機能を提供（今日、今週、今月、期限切れ）
 * 要件: 4.5 - 期限フィルター機能
 */

import React from 'react';
import { Dropdown, DropdownOption } from '../ui/dropdown';
import { Badge } from '../ui/badge';
import { DateRangePreset, getDateRangePresetLabel, getDateRangeFromPreset } from '../../lib/utils';

export interface DueDateFilterProps {
  value?: DateRangePreset;
  onSelect: (preset?: DateRangePreset, dateRange?: { start?: Date; end?: Date }) => void;
  className?: string;
  label?: string;
}

export const DueDateFilter: React.FC<DueDateFilterProps> = ({
  value,
  onSelect,
  className,
  label = '期限'
}) => {
  // 期限フィルターオプションの定義
  const dueDateOptions: DropdownOption[] = [
    { value: '', label: 'すべての期限' },
    { value: 'today', label: '今日' },
    { value: 'this-week', label: '今週' },
    { value: 'this-month', label: '今月' },
    { value: 'overdue', label: '期限切れ' },
    { value: 'no-due-date', label: '期限なし' }
  ];

  // 選択処理
  const handleSelect = (selectedValue: string) => {
    if (selectedValue === '') {
      onSelect(undefined, undefined);
    } else {
      const preset = selectedValue as DateRangePreset;
      const dateRange = getDateRangeFromPreset(preset);
      onSelect(preset, dateRange || undefined);
    }
  };

  // 期限プリセットのバッジバリアント
  const getDueDateBadgeVariant = (preset: DateRangePreset) => {
    switch (preset) {
      case 'overdue':
        return 'danger';
      case 'today':
        return 'warning';
      case 'this-week':
        return 'primary';
      case 'this-month':
        return 'secondary';
      case 'no-due-date':
        return 'default';
      default:
        return 'default';
    }
  };

  // 期限プリセットのアイコン
  const getDueDateIcon = (preset: DateRangePreset) => {
    switch (preset) {
      case 'overdue':
        return (
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        );
      case 'today':
        return (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case 'this-week':
        return (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        );
      case 'this-month':
        return (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h6a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
        );
      case 'no-due-date':
        return (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364L18.364 5.636"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className={className}>
      <Dropdown
        label={label}
        options={dueDateOptions}
        value={value || ''}
        onSelect={handleSelect}
        placeholder="期限を選択"
      />
      
      {/* 選択中の期限フィルターを表示 */}
      {value && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">選択中:</span>
          <Badge
            variant={getDueDateBadgeVariant(value)}
            size="sm"
          >
            <div className="flex items-center gap-1">
              {getDueDateIcon(value)}
              {getDateRangePresetLabel(value)}
            </div>
          </Badge>
        </div>
      )}
    </div>
  );
};

DueDateFilter.displayName = 'DueDateFilter';