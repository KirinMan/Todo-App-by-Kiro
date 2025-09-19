/**
 * カテゴリ管理メインコンポーネント
 * カテゴリの作成、編集、削除、一覧表示を統合
 * 要件 2.3: カテゴリ管理機能の統合
 */

import React, { useState } from 'react';
import { CategoryList } from './CategoryList';
import { CategoryForm } from './CategoryForm';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useTodoStore } from '@/lib/store';
import { Category } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CategoryManagerProps {
  className?: string;
  showQuickAdd?: boolean; // クイック追加フォームを表示するか
}

export const CategoryManager: React.FC<CategoryManagerProps> = ({
  className,
  showQuickAdd = false,
}) => {
  const { categories, addCategory } = useTodoStore();
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // クイック追加
  const handleQuickAdd = async (categoryData: Omit<Category, 'id'>) => {
    setIsLoading(true);
    try {
      addCategory(categoryData);
      setIsQuickAddOpen(false);
    } catch (error) {
      console.error('Failed to create category:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* 統計情報 */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">カテゴリ統計</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{categories.length}</div>
            <div className="text-sm text-gray-600">総カテゴリ数</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {categories.length > 0 ? 1 : 0}
            </div>
            <div className="text-sm text-gray-600">デフォルトカテゴリ</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {Math.max(0, categories.length - 1)}
            </div>
            <div className="text-sm text-gray-600">カスタムカテゴリ</div>
          </div>
        </div>
      </div>

      {/* クイック追加フォーム */}
      {showQuickAdd && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">クイック追加</h3>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsQuickAddOpen(!isQuickAddOpen)}
            >
              {isQuickAddOpen ? '閉じる' : '新しいカテゴリ'}
            </Button>
          </div>
          
          {isQuickAddOpen && (
            <CategoryForm
              onSubmit={handleQuickAdd}
              onCancel={() => setIsQuickAddOpen(false)}
              isLoading={isLoading}
              className="border-t border-gray-200 pt-4"
            />
          )}
        </div>
      )}

      {/* カテゴリ一覧 */}
      <div className="bg-white rounded-lg border border-gray-200">
        <CategoryList />
      </div>

      {/* ヘルプ情報 */}
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <h4 className="font-medium text-blue-900 mb-2">カテゴリ管理について</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• デフォルトカテゴリは削除できません</li>
          <li>• カテゴリを削除すると、そのカテゴリのタスクはデフォルトカテゴリに移動されます</li>
          <li>• カテゴリの色は識別しやすくするために設定してください</li>
          <li>• カテゴリ名は50文字以内で設定してください</li>
        </ul>
      </div>
    </div>
  );
};

export default CategoryManager;