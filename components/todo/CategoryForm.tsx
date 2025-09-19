/**
 * カテゴリ作成・編集フォームコンポーネント
 * 要件 2.3: カテゴリ作成・編集機能
 */

import React, { useState, useEffect } from 'react';
import { Category } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ColorPicker } from '@/components/ui/color-picker';
import { cn } from '@/lib/utils';

interface CategoryFormProps {
  category?: Category; // 編集時に渡される既存カテゴリ
  onSubmit: (categoryData: Omit<Category, 'id'>) => void;
  onCancel: () => void;
  isLoading?: boolean;
  className?: string;
}

export const CategoryForm: React.FC<CategoryFormProps> = ({
  category,
  onSubmit,
  onCancel,
  isLoading = false,
  className,
}) => {
  const [name, setName] = useState(category?.name || '');
  const [color, setColor] = useState(category?.color || '#3B82F6');
  const [errors, setErrors] = useState<{ name?: string }>({});

  // カテゴリが変更された時にフォームを更新
  useEffect(() => {
    if (category) {
      setName(category.name);
      setColor(category.color);
    } else {
      setName('');
      setColor('#3B82F6');
    }
    setErrors({});
  }, [category]);

  // バリデーション
  const validateForm = (): boolean => {
    const newErrors: { name?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'カテゴリ名は必須です';
    } else if (name.trim().length > 50) {
      newErrors.name = 'カテゴリ名は50文字以内で入力してください';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // フォーム送信
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    onSubmit({
      name: name.trim(),
      color: color,
    });
  };

  // 名前変更時のバリデーション
  const handleNameChange = (value: string) => {
    setName(value);
    if (errors.name && value.trim()) {
      setErrors({ ...errors, name: undefined });
    }
  };

  const isEditing = !!category;

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-4', className)}>
      {/* フォームタイトル */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900">
          {isEditing ? 'カテゴリを編集' : '新しいカテゴリを作成'}
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          {isEditing 
            ? 'カテゴリの名前と色を変更できます' 
            : 'タスクを整理するためのカテゴリを作成します'
          }
        </p>
      </div>

      {/* カテゴリ名入力 */}
      <div>
        <label htmlFor="category-name" className="block text-sm font-medium text-gray-700 mb-1">
          カテゴリ名 <span className="text-red-500">*</span>
        </label>
        <Input
          id="category-name"
          type="text"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="例: 仕事、個人、買い物"
          disabled={isLoading}
          error={errors.name}
          maxLength={50}
          className="w-full"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600" role="alert">
            {errors.name}
          </p>
        )}
      </div>

      {/* カラー選択 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          カテゴリカラー
        </label>
        <div className="flex items-center gap-3">
          <ColorPicker
            value={color}
            onChange={setColor}
            disabled={isLoading}
          />
          <div className="flex-1">
            <p className="text-sm text-gray-600">
              カテゴリを識別しやすくするための色を選択してください
            </p>
            <p className="text-xs text-gray-500 mt-1">
              選択した色: {color}
            </p>
          </div>
        </div>
      </div>

      {/* プレビュー */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          プレビュー
        </label>
        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
          <div
            className="w-4 h-4 rounded-full border border-gray-300"
            style={{ backgroundColor: color }}
          />
          <span className="text-sm font-medium text-gray-900">
            {name.trim() || 'カテゴリ名'}
          </span>
        </div>
      </div>

      {/* アクションボタン */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isLoading}
        >
          キャンセル
        </Button>
        <Button
          type="submit"
          disabled={isLoading || !name.trim()}
          isLoading={isLoading}
        >
          {isEditing ? '更新' : '作成'}
        </Button>
      </div>
    </form>
  );
};

export default CategoryForm;