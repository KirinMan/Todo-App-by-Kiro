/**
 * ColorPicker コンポーネントのテスト
 * カラーピッカー機能のテスト
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ColorPicker } from '../color-picker';

describe('ColorPicker', () => {
  const mockOnChange = jest.fn();
  const defaultProps = {
    value: '#3B82F6',
    onChange: mockOnChange
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('基本表示', () => {
    it('正しくレンダリングされる', () => {
      render(<ColorPicker {...defaultProps} />);

      const colorButton = screen.getByRole('button', { name: '色を選択' });
      expect(colorButton).toBeInTheDocument();
      expect(colorButton).toHaveStyle({ backgroundColor: '#3B82F6' });
    });

    it('カラーパレットが初期状態では非表示', () => {
      render(<ColorPicker {...defaultProps} />);

      expect(screen.queryByText('プリセットカラー')).not.toBeInTheDocument();
      expect(screen.queryByText('カスタムカラー')).not.toBeInTheDocument();
    });
  });

  describe('カラーパレット表示', () => {
    it('カラーボタンをクリックするとパレットが表示される', async () => {
      const user = userEvent.setup();
      render(<ColorPicker {...defaultProps} />);

      const colorButton = screen.getByRole('button', { name: '色を選択' });
      await user.click(colorButton);

      expect(screen.getByText('プリセットカラー')).toBeInTheDocument();
      expect(screen.getByText('カスタムカラー')).toBeInTheDocument();
    });

    it('オーバーレイをクリックするとパレットが閉じる', async () => {
      const user = userEvent.setup();
      render(<ColorPicker {...defaultProps} />);

      // パレットを開く
      const colorButton = screen.getByRole('button', { name: '色を選択' });
      await user.click(colorButton);

      expect(screen.getByText('プリセットカラー')).toBeInTheDocument();

      // オーバーレイをクリック
      const overlay = document.querySelector('.fixed.inset-0');
      expect(overlay).toBeInTheDocument();
      
      if (overlay) {
        fireEvent.click(overlay);
      }

      await waitFor(() => {
        expect(screen.queryByText('プリセットカラー')).not.toBeInTheDocument();
      });
    });

    it('閉じるボタンでパレットが閉じる', async () => {
      const user = userEvent.setup();
      render(<ColorPicker {...defaultProps} />);

      // パレットを開く
      const colorButton = screen.getByRole('button', { name: '色を選択' });
      await user.click(colorButton);

      // 閉じるボタンをクリック
      const closeButton = screen.getByRole('button', { name: '閉じる' });
      await user.click(closeButton);

      await waitFor(() => {
        expect(screen.queryByText('プリセットカラー')).not.toBeInTheDocument();
      });
    });
  });

  describe('プリセットカラー選択', () => {
    it('プリセットカラーを選択できる', async () => {
      const user = userEvent.setup();
      render(<ColorPicker {...defaultProps} />);

      // パレットを開く
      const colorButton = screen.getByRole('button', { name: '色を選択' });
      await user.click(colorButton);

      // プリセットカラーを選択（最初のカラーボタン）
      const presetColorButtons = screen.getAllByLabelText(/色を選択: #/);
      await user.click(presetColorButtons[0]);

      expect(mockOnChange).toHaveBeenCalled();
      
      // パレットが閉じることを確認
      await waitFor(() => {
        expect(screen.queryByText('プリセットカラー')).not.toBeInTheDocument();
      });
    });

    it('現在選択されているカラーがハイライトされる', async () => {
      const user = userEvent.setup();
      render(<ColorPicker value="#10B981" onChange={mockOnChange} />);

      // パレットを開く
      const colorButton = screen.getByRole('button', { name: '色を選択' });
      await user.click(colorButton);

      // 選択されているカラーボタンを探す
      const selectedColorButton = screen.getByLabelText('色を選択: #10B981');
      expect(selectedColorButton).toHaveClass('border-gray-800');
    });
  });

  describe('カスタムカラー', () => {
    it('カラーピッカーで色を選択できる', async () => {
      const user = userEvent.setup();
      render(<ColorPicker {...defaultProps} />);

      // パレットを開く
      const colorButton = screen.getByRole('button', { name: '色を選択' });
      await user.click(colorButton);

      // カスタムカラーピッカーを使用
      const colorInput = screen.getByLabelText('カスタムカラーを選択');
      fireEvent.change(colorInput, { target: { value: '#FF0000' } });

      expect(mockOnChange).toHaveBeenCalledWith('#FF0000');
    });

    it('テキスト入力で色を指定できる', async () => {
      const user = userEvent.setup();
      render(<ColorPicker {...defaultProps} />);

      // パレットを開く
      const colorButton = screen.getByRole('button', { name: '色を選択' });
      await user.click(colorButton);

      // テキスト入力フィールドを使用
      const textInput = screen.getByPlaceholderText('#000000');
      await user.clear(textInput);
      await user.type(textInput, '#FF0000');

      expect(mockOnChange).toHaveBeenCalledWith('#FF0000');
    });

    it('無効な色コードは無視される', async () => {
      const user = userEvent.setup();
      render(<ColorPicker {...defaultProps} />);

      // パレットを開く
      const colorButton = screen.getByRole('button', { name: '色を選択' });
      await user.click(colorButton);

      // 無効な色コードを入力
      const textInput = screen.getByPlaceholderText('#000000');
      await user.clear(textInput);
      await user.type(textInput, 'invalid');

      // onChangeが呼ばれないことを確認
      expect(mockOnChange).not.toHaveBeenCalledWith('invalid');
    });
  });

  describe('無効化状態', () => {
    it('disabled状態では操作できない', () => {
      render(<ColorPicker {...defaultProps} disabled={true} />);

      const colorButton = screen.getByRole('button', { name: '色を選択' });
      expect(colorButton).toBeDisabled();
      expect(colorButton).toHaveClass('opacity-50', 'cursor-not-allowed');
    });

    it('disabled状態ではパレットが開かない', async () => {
      const user = userEvent.setup();
      render(<ColorPicker {...defaultProps} disabled={true} />);

      const colorButton = screen.getByRole('button', { name: '色を選択' });
      await user.click(colorButton);

      expect(screen.queryByText('プリセットカラー')).not.toBeInTheDocument();
    });
  });

  describe('アクセシビリティ', () => {
    it('適切なARIAラベルが設定されている', () => {
      render(<ColorPicker {...defaultProps} />);

      const colorButton = screen.getByRole('button', { name: '色を選択' });
      expect(colorButton).toHaveAttribute('aria-label', '色を選択');
    });

    it('スクリーンリーダー用のテキストが含まれている', () => {
      render(<ColorPicker {...defaultProps} />);

      expect(screen.getByText('現在の色: #3B82F6')).toBeInTheDocument();
    });

    it('キーボードナビゲーションが機能する', async () => {
      const user = userEvent.setup();
      render(<ColorPicker {...defaultProps} />);

      const colorButton = screen.getByRole('button', { name: '色を選択' });
      
      // Enterキーでパレットを開く
      colorButton.focus();
      await user.keyboard('{Enter}');

      expect(screen.getByText('プリセットカラー')).toBeInTheDocument();
    });
  });
});