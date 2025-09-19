/**
 * カテゴリフィルターコンポーネント
 * カテゴリによる絞り込み機能を提供
 * 要件: 4.3 - カテゴリフィルター機能
 */

import React from 'react';
import { Dropdown, DropdownOption } from '../ui/dropdown';
import { Badge } from '../ui/badge';
import { Category } from '../../lib/types';

export interface CategoryFilterProps {
  categories: Category[];
  value?: string;
  onSelect: (categoryId?: string) => void;
  className?: string;
  label?: string;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  value,
  onSelect,
  className,
  label = 'カテゴリ'
}) => {
  // カテゴリオプションの生成
  const categoryOptions: DropdownOption[] = [
    { value: '', label: 'すべてのカテゴリ' },
    ...categories.map(category => ({
      value: category.id,
      label: category.name
    }))
  ];

  // 選択処理
  const handleSelect = (selectedValue: string) => {
    if (selectedValue === '') {
      onSelect(undefined);
    } else {
      onSelect(selectedValue);
    }
  };

  // 選択中のカテゴリを取得
  const selectedCategory = categories.find(cat => cat.id === value);

  return (
    <div className={className}>
      <Dropdown
        label={label}
        options={categoryOptions}
        value={value || ''}
        onSelect={handleSelect}
        placeholder="カテゴリを選択"
      />
      
      {/* 選択中のカテゴリを表示 */}
      {selectedCategory && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">選択中:</span>
          <Badge
            size="sm"
            style={{ 
              backgroundColor: `${selectedCategory.color}20`,
              color: selectedCategory.color,
              borderColor: `${selectedCategory.color}40`
            }}
            className="border"
          >
            <div 
              className="w-2 h-2 rounded-full mr-1"
              style={{ backgroundColor: selectedCategory.color }}
            />
            {selectedCategory.name}
          </Badge>
        </div>
      )}
    </div>
  );
};

CategoryFilter.displayName = 'CategoryFilter';