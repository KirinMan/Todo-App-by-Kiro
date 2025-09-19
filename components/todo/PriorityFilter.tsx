/**
 * 優先度フィルターコンポーネント
 * 優先度による絞り込み機能を提供
 * 要件: 4.2 - 優先度フィルター機能
 */

import React from 'react';
import { Dropdown, DropdownOption } from '../ui/dropdown';
import { Badge } from '../ui/badge';
import { Priority } from '../../lib/types';
import { getPriorityLabel } from '../../lib/utils';

export interface PriorityFilterProps {
  value?: Priority;
  onSelect: (priority?: Priority) => void;
  className?: string;
  label?: string;
}

export const PriorityFilter: React.FC<PriorityFilterProps> = ({
  value,
  onSelect,
  className,
  label = '優先度'
}) => {
  // 優先度オプションの定義
  const priorityOptions: DropdownOption[] = [
    { value: '', label: 'すべての優先度' },
    { value: 'high', label: '高' },
    { value: 'medium', label: '中' },
    { value: 'low', label: '低' }
  ];

  // 優先度の色マッピング
  const getPriorityBadgeVariant = (priority: Priority) => {
    switch (priority) {
      case 'high':
        return 'danger';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  // 選択処理
  const handleSelect = (selectedValue: string) => {
    if (selectedValue === '') {
      onSelect(undefined);
    } else {
      onSelect(selectedValue as Priority);
    }
  };

  // カスタムオプションレンダリング
  const renderOption = (option: DropdownOption) => {
    if (option.value === '') {
      return option.label;
    }

    const priority = option.value as Priority;
    return (
      <div className="flex items-center gap-2">
        <Badge
          variant={getPriorityBadgeVariant(priority)}
          size="sm"
        >
          {getPriorityLabel(priority)}
        </Badge>
      </div>
    );
  };

  return (
    <div className={className}>
      <Dropdown
        label={label}
        options={priorityOptions}
        value={value || ''}
        onSelect={handleSelect}
        placeholder="優先度を選択"
      />
      
      {/* 選択中の優先度を表示 */}
      {value && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">選択中:</span>
          <Badge
            variant={getPriorityBadgeVariant(value)}
            size="sm"
          >
            {getPriorityLabel(value)}
          </Badge>
        </div>
      )}
    </div>
  );
};

PriorityFilter.displayName = 'PriorityFilter';