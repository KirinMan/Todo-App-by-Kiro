/**
 * CategoryForm コンポーネントのテスト
 * 要件 2.3: カテゴリ作成・編集フォームのテスト
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CategoryForm } from '../CategoryForm';
import { Category } from '@/lib/types';

// モックカテゴリ
const mockCategory: Category = {
  id: 'test-category-1',
  name: 'テストカテゴリ',
  color: '#3B82F6'
};

describe('CategoryForm', () => {
  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('新規作成モード', () => {
    it('正しくレンダリングされる', () => {
      render(
        <CategoryForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText('新しいカテゴリを作成')).toBeInTheDocument();
      expect(screen.getByLabelText(/カテゴリ名/)).toBeInTheDocument();
      expect(screen.getByText('カテゴリカラー')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '作成' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'キャンセル' })).toBeInTheDocument();
    });

    it('初期状態では作成ボタンが無効化されている', () => {
      render(
        <CategoryForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByRole('button', { name: '作成' })).toBeDisabled();
    });

    it('カテゴリ名を入力すると作成ボタンが有効になる', async () => {
      const user = userEvent.setup();
      render(
        <CategoryForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      const nameInput = screen.getByLabelText(/カテゴリ名/);
      await user.type(nameInput, 'テストカテゴリ');

      expect(screen.getByRole('button', { name: '作成' })).toBeEnabled();
    });

    it('有効なデータでフォームを送信できる', async () => {
      const user = userEvent.setup();
      render(
        <CategoryForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      const nameInput = screen.getByLabelText(/カテゴリ名/);
      await user.type(nameInput, 'テストカテゴリ');

      const submitButton = screen.getByRole('button', { name: '作成' });
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        name: 'テストカテゴリ',
        color: '#3B82F6' // デフォルトカラー
      });
    });

    it('キャンセルボタンをクリックするとonCancelが呼ばれる', async () => {
      const user = userEvent.setup();
      render(
        <CategoryForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      const cancelButton = screen.getByRole('button', { name: 'キャンセル' });
      await user.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalled();
    });
  });

  describe('編集モード', () => {
    it('既存カテゴリの情報で初期化される', () => {
      render(
        <CategoryForm
          category={mockCategory}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText('カテゴリを編集')).toBeInTheDocument();
      expect(screen.getByDisplayValue('テストカテゴリ')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '更新' })).toBeInTheDocument();
    });

    it('カテゴリ情報を更新できる', async () => {
      const user = userEvent.setup();
      render(
        <CategoryForm
          category={mockCategory}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      const nameInput = screen.getByDisplayValue('テストカテゴリ');
      await user.clear(nameInput);
      await user.type(nameInput, '更新されたカテゴリ');

      const submitButton = screen.getByRole('button', { name: '更新' });
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        name: '更新されたカテゴリ',
        color: '#3B82F6'
      });
    });
  });

  describe('バリデーション', () => {
    it('空のカテゴリ名でエラーが表示される', async () => {
      const user = userEvent.setup();
      render(
        <CategoryForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      const nameInput = screen.getByLabelText(/カテゴリ名/);
      await user.type(nameInput, 'テスト');
      await user.clear(nameInput);

      // フォーカスを外してバリデーションをトリガー
      fireEvent.blur(nameInput);

      // フォーム送信を試行
      const submitButton = screen.getByRole('button', { name: '作成' });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('カテゴリ名は必須です')).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('長すぎるカテゴリ名でエラーが表示される', async () => {
      const user = userEvent.setup();
      render(
        <CategoryForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      const nameInput = screen.getByLabelText(/カテゴリ名/);
      const longName = 'a'.repeat(51); // 51文字
      await user.type(nameInput, longName);

      const submitButton = screen.getByRole('button', { name: '作成' });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('カテゴリ名は50文字以内で入力してください')).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  describe('ローディング状態', () => {
    it('ローディング中はフォームが無効化される', () => {
      render(
        <CategoryForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
          isLoading={true}
        />
      );

      expect(screen.getByLabelText(/カテゴリ名/)).toBeDisabled();
      expect(screen.getByRole('button', { name: 'キャンセル' })).toBeDisabled();
    });
  });

  describe('プレビュー機能', () => {
    it('入力内容がプレビューに反映される', async () => {
      const user = userEvent.setup();
      render(
        <CategoryForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      const nameInput = screen.getByLabelText(/カテゴリ名/);
      await user.type(nameInput, 'プレビューテスト');

      expect(screen.getByText('プレビューテスト')).toBeInTheDocument();
    });

    it('カテゴリ名が空の場合はデフォルトテキストが表示される', () => {
      render(
        <CategoryForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText('カテゴリ名')).toBeInTheDocument();
    });
  });
});