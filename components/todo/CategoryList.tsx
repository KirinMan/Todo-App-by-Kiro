/**
 * カテゴリ一覧表示コンポーネント
 * 要件 2.3: カテゴリ一覧表示、編集、削除機能
 */

import React, { useState } from 'react';
import { Category } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Badge } from '@/components/ui/badge';
import { useTodoStore } from '@/lib/store';
import { CategoryForm } from './CategoryForm';
import { cn } from '@/lib/utils';

interface CategoryListProps {
  className?: string;
}

export const CategoryList: React.FC<CategoryListProps> = ({ className }) => {
  const { categories, addCategory, updateCategory, deleteCategory, todos } = useTodoStore();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // カテゴリごとのタスク数を計算
  const getCategoryTaskCount = (categoryId: string): number => {
    return todos.filter(todo => todo.category.id === categoryId).length;
  };

  // デフォルトカテゴリかどうかを判定（最初のカテゴリ）
  const isDefaultCategory = (categoryId: string): boolean => {
    return categories.length > 0 && categories[0].id === categoryId;
  };

  // カテゴリ作成
  const handleCreateCategory = async (categoryData: Omit<Category, 'id'>) => {
    setIsLoading(true);
    try {
      addCategory(categoryData);
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error('Failed to create category:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // カテゴリ編集
  const handleEditCategory = async (categoryData: Omit<Category, 'id'>) => {
    if (!editingCategory) return;
    
    setIsLoading(true);
    try {
      updateCategory(editingCategory.id, categoryData);
      setIsEditModalOpen(false);
      setEditingCategory(null);
    } catch (error) {
      console.error('Failed to update category:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // カテゴリ削除
  const handleDeleteCategory = async () => {
    if (!deletingCategory) return;
    
    setIsLoading(true);
    try {
      deleteCategory(deletingCategory.id);
      setDeletingCategory(null);
    } catch (error) {
      console.error('Failed to delete category:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 編集開始
  const startEdit = (category: Category) => {
    setEditingCategory(category);
    setIsEditModalOpen(true);
  };

  // 削除確認開始
  const startDelete = (category: Category) => {
    setDeletingCategory(category);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">カテゴリ管理</h2>
          <p className="text-sm text-gray-600 mt-1">
            タスクを整理するためのカテゴリを管理します
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          新しいカテゴリ
        </Button>
      </div>

      {/* カテゴリ一覧 */}
      <div className="space-y-2">
        {categories.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>カテゴリがありません</p>
            <p className="text-sm mt-1">新しいカテゴリを作成してください</p>
          </div>
        ) : (
          categories.map((category) => {
            const taskCount = getCategoryTaskCount(category.id);
            const isDefault = isDefaultCategory(category.id);
            
            return (
              <div
                key={category.id}
                className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
              >
                {/* カテゴリ情報 */}
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full border border-gray-300"
                    style={{ backgroundColor: category.color }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">
                        {category.name}
                      </span>
                      {isDefault && (
                        <Badge variant="secondary" size="sm">
                          デフォルト
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">
                      {taskCount}個のタスク
                    </p>
                  </div>
                </div>

                {/* アクションボタン */}
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => startEdit(category)}
                  >
                    編集
                  </Button>
                  {!isDefault && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => startDelete(category)}
                    >
                      削除
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 作成モーダル */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="新しいカテゴリを作成"
      >
        <CategoryForm
          onSubmit={handleCreateCategory}
          onCancel={() => setIsCreateModalOpen(false)}
          isLoading={isLoading}
        />
      </Modal>

      {/* 編集モーダル */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingCategory(null);
        }}
        title="カテゴリを編集"
      >
        {editingCategory && (
          <CategoryForm
            category={editingCategory}
            onSubmit={handleEditCategory}
            onCancel={() => {
              setIsEditModalOpen(false);
              setEditingCategory(null);
            }}
            isLoading={isLoading}
          />
        )}
      </Modal>

      {/* 削除確認モーダル */}
      <Modal
        isOpen={!!deletingCategory}
        onClose={() => setDeletingCategory(null)}
        title="カテゴリを削除"
      >
        {deletingCategory && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-red-900">
                  カテゴリ「{deletingCategory.name}」を削除しますか？
                </h4>
                <p className="text-sm text-red-700 mt-1">
                  このカテゴリに属する{getCategoryTaskCount(deletingCategory.id)}個のタスクは、
                  デフォルトカテゴリに移動されます。この操作は元に戻せません。
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setDeletingCategory(null)}
                disabled={isLoading}
              >
                キャンセル
              </Button>
              <Button
                variant="danger"
                onClick={handleDeleteCategory}
                isLoading={isLoading}
              >
                削除する
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CategoryList;