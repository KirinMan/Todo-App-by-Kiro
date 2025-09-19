/**
 * フィルターバーコンポーネント
 * 検索とフィルタリング機能を統合したコンポーネント
 * モバイルファーストのレスポンシブデザイン対応
 * 要件: 4.1, 4.2, 4.3, 4.4, 4.5 - 検索とフィルタリング機能の統合
 * 要件: 3.4 - レスポンシブデザインとモバイル対応
 */

import React, { useCallback, useState, memo, useMemo } from 'react';
import { SearchBar } from './SearchBar';
import { PriorityFilter } from './PriorityFilter';
import { CategoryFilter } from './CategoryFilter';
import { CompletionFilter } from './CompletionFilter';
import { DueDateFilter } from './DueDateFilter';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useBreakpoint } from '../layout/MobileLayout';
import { TodoFilters, Category, Priority } from '../../lib/types';
import { DateRangePreset } from '../../lib/utils';

export interface FilterBarProps {
  filters: TodoFilters;
  categories: Category[];
  onFiltersChange: (filters: Partial<TodoFilters>) => void;
  onClearFilters: () => void;
  className?: string;
  compact?: boolean;
}

export const FilterBar: React.FC<FilterBarProps> = memo(({
  filters,
  categories,
  onFiltersChange,
  onClearFilters,
  className,
  compact = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { isMobile, isTablet } = useBreakpoint();
  // 検索クエリの変更
  const handleSearchChange = useCallback((search: string) => {
    onFiltersChange({ search });
  }, [onFiltersChange]);

  // 優先度フィルターの変更
  const handlePriorityChange = useCallback((priority?: Priority) => {
    onFiltersChange({ priority });
  }, [onFiltersChange]);

  // カテゴリフィルターの変更
  const handleCategoryChange = useCallback((categoryId?: string) => {
    onFiltersChange({ categoryId });
  }, [onFiltersChange]);

  // 完了状態フィルターの変更
  const handleCompletionChange = useCallback((completed?: boolean) => {
    onFiltersChange({ completed });
  }, [onFiltersChange]);

  // 期限フィルターの変更
  const handleDueDateChange = useCallback((preset?: DateRangePreset, dueDateRange?: { start?: Date; end?: Date }) => {
    if (preset === 'no-due-date') {
      // 期限なしの場合は特別な処理
      onFiltersChange({ dueDateRange: { start: undefined, end: undefined } });
    } else {
      onFiltersChange({ dueDateRange });
    }
  }, [onFiltersChange]);

  // アクティブなフィルターの数を計算 - メモ化で計算コストを削減
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.priority) count++;
    if (filters.categoryId) count++;
    if (filters.completed !== undefined) count++;
    if (filters.dueDateRange) count++;
    return count;
  }, [filters.search, filters.priority, filters.categoryId, filters.completed, filters.dueDateRange]);

  // フィルターがアクティブかどうか - メモ化
  const hasActiveFilters = useMemo(() => activeFiltersCount > 0, [activeFiltersCount]);

  return (
    <div className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg ${isMobile ? 'p-3' : 'p-4'} space-y-3 ${className || ''}`}>
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className={`font-semibold text-gray-900 dark:text-gray-100 ${isMobile ? 'text-base' : 'text-lg'}`}>
            検索・フィルター
          </h3>
          {isMobile && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1"
              aria-label={isExpanded ? 'フィルターを閉じる' : 'フィルターを開く'}
            >
              <svg 
                className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </Button>
          )}
        </div>
        
        {/* アクティブフィルター数とクリアボタン */}
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <>
              <Badge variant="primary" size="sm">
                {activeFiltersCount}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearFilters}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                {!isMobile && <span className="ml-1">クリア</span>}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* 検索バー - 常に表示 */}
      <div className="w-full">
        <SearchBar
          value={filters.search}
          onSearch={handleSearchChange}
          placeholder={isMobile ? "検索..." : "タスクのタイトルや説明を検索..."}
          className="w-full"
        />
      </div>

      {/* フィルターグリッド - モバイルでは折りたたみ可能 */}
      <div className={`${isMobile && !isExpanded ? 'hidden' : 'block'}`}>
        <div className={`grid gap-3 ${
          isMobile 
            ? 'grid-cols-1' 
            : isTablet 
              ? 'grid-cols-2' 
              : compact 
                ? 'grid-cols-2 lg:grid-cols-4' 
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
        }`}>
          {/* 優先度フィルター */}
          <PriorityFilter
            value={filters.priority}
            onSelect={handlePriorityChange}
          />

          {/* カテゴリフィルター */}
          <CategoryFilter
            categories={categories}
            value={filters.categoryId}
            onSelect={handleCategoryChange}
          />

          {/* 完了状態フィルター */}
          <CompletionFilter
            value={filters.completed}
            onSelect={handleCompletionChange}
          />

          {/* 期限フィルター */}
          <DueDateFilter
            onSelect={handleDueDateChange}
          />
        </div>
      </div>

      {/* アクティブフィルターの概要表示 - デスクトップのみ */}
      {hasActiveFilters && !isMobile && (
        <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">アクティブなフィルター:</span>
            
            {filters.search && (
              <Badge variant="secondary" size="sm">
                検索: "{filters.search.length > 10 ? filters.search.substring(0, 10) + '...' : filters.search}"
              </Badge>
            )}
            
            {filters.priority && (
              <Badge variant="secondary" size="sm">
                優先度: {filters.priority === 'high' ? '高' : filters.priority === 'medium' ? '中' : '低'}
              </Badge>
            )}
            
            {filters.categoryId && (
              <Badge variant="secondary" size="sm">
                カテゴリ: {categories.find(cat => cat.id === filters.categoryId)?.name || '不明'}
              </Badge>
            )}
            
            {filters.completed !== undefined && (
              <Badge variant="secondary" size="sm">
                状態: {filters.completed ? '完了済み' : '未完了'}
              </Badge>
            )}
            
            {filters.dueDateRange && (
              <Badge variant="secondary" size="sm">
                期限: フィルター適用中
              </Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

FilterBar.displayName = 'FilterBar';