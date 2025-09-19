/**
 * カテゴリ管理機能のデモページ
 * 要件 2.3: カテゴリ管理機能のテスト・デモ用ページ
 */

'use client';

import React, { useEffect } from 'react';
import { CategoryManagerDemo } from '@/components/todo/CategoryManagerDemo';
import { initializeTodoStore } from '@/lib/store';

export default function CategoryDemoPage() {
  useEffect(() => {
    // ストアを初期化
    initializeTodoStore();
  }, []);

  return (
    <main className="min-h-screen bg-gray-50">
      <CategoryManagerDemo />
    </main>
  );
}