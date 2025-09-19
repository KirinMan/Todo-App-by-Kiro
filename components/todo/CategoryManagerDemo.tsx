/**
 * カテゴリ管理機能のデモコンポーネント
 * 開発・テスト用のデモページ
 */

import React from 'react';
import { CategoryManager } from './CategoryManager';
import { CategoryList } from './CategoryList';
import { CategoryForm } from './CategoryForm';
import { useTodoStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useState } from 'react';

export const CategoryManagerDemo: React.FC = () => {
  const { categories, addCategory } = useTodoStore();
  const [showFormDemo, setShowFormDemo] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleDemoSubmit = async (categoryData: any) => {
    setIsLoading(true);
    try {
      addCategory(categoryData);
      setShowFormDemo(false);
    } catch (error) {
      console.error('Failed to create category:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* ページヘッダー */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          カテゴリ管理機能デモ
        </h1>
        <p className="text-gray-600">
          タスクを整理するためのカテゴリ管理機能をテストできます
        </p>
      </div>

      {/* 現在の状態表示 */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">現在の状態</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-medium text-gray-700">カテゴリ数</h3>
            <p className="text-2xl font-bold text-blue-600">{categories.length}</p>
          </div>
          <div>
            <h3 className="font-medium text-gray-700">デフォルトカテゴリ</h3>
            <p className="text-sm text-gray-600">
              {categories.length > 0 ? categories[0].name : 'なし'}
            </p>
          </div>
        </div>
      </div>

      {/* デモアクション */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h2 className="text-lg font-semibold mb-4">デモアクション</h2>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setShowFormDemo(true)}>
            カテゴリフォームをテスト
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              addCategory({
                name: `テストカテゴリ ${Date.now()}`,
                color: '#' + Math.floor(Math.random()*16777215).toString(16)
              });
            }}
          >
            ランダムカテゴリを追加
          </Button>
        </div>
      </div>

      {/* メインのカテゴリ管理コンポーネント */}
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          統合カテゴリ管理
        </h2>
        <CategoryManager showQuickAdd={true} />
      </div>

      {/* 個別コンポーネントのデモ */}
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          カテゴリ一覧のみ
        </h2>
        <div className="bg-white rounded-lg border border-gray-200">
          <CategoryList />
        </div>
      </div>

      {/* フォームデモモーダル */}
      <Modal
        isOpen={showFormDemo}
        onClose={() => setShowFormDemo(false)}
        title="カテゴリフォームデモ"
      >
        <CategoryForm
          onSubmit={handleDemoSubmit}
          onCancel={() => setShowFormDemo(false)}
          isLoading={isLoading}
        />
      </Modal>

      {/* 使用方法の説明 */}
      <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">
          カテゴリ管理機能の使用方法
        </h3>
        <div className="space-y-2 text-sm text-blue-800">
          <p><strong>作成:</strong> 「新しいカテゴリ」ボタンから新しいカテゴリを作成できます</p>
          <p><strong>編集:</strong> 各カテゴリの「編集」ボタンから名前と色を変更できます</p>
          <p><strong>削除:</strong> デフォルトカテゴリ以外は「削除」ボタンで削除できます</p>
          <p><strong>色選択:</strong> プリセットカラーまたはカスタムカラーを選択できます</p>
          <p><strong>制限事項:</strong> デフォルトカテゴリ（最初のカテゴリ）は削除できません</p>
        </div>
      </div>
    </div>
  );
};

export default CategoryManagerDemo;