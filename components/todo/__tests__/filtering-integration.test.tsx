/**
 * フィルタリング機能の統合テスト
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FilterDemo } from '../FilterDemo';

// モック関数の設定
jest.mock('../../../lib/utils', () => ({
  ...jest.requireActual('../../../lib/utils'),
  debounce: (fn: Function) => fn // デバウンスを無効化してテストを簡単にする
}));

describe('フィルタリング機能統合テスト', () => {
  test('検索フィルターが正しく動作する', async () => {
    render(<FilterDemo />);
    
    // 初期状態でタスクが表示されていることを確認
    expect(screen.getByText(/総タスク数/)).toBeInTheDocument();
    
    // 検索を実行
    const searchInput = screen.getByPlaceholderText('タスクを検索...');
    fireEvent.change(searchInput, { target: { value: 'React' } });
    
    // 検索結果が反映されることを確認
    await waitFor(() => {
      const filteredCount = screen.getByText(/表示中/);
      expect(filteredCount).toBeInTheDocument();
    });
  });

  test('優先度フィルターが正しく動作する', async () => {
    render(<FilterDemo />);
    
    // 優先度フィルターを選択
    const priorityDropdown = screen.getByLabelText('優先度');
    fireEvent.click(priorityDropdown);
    
    const highPriorityOption = screen.getByText('高');
    fireEvent.click(highPriorityOption);
    
    // フィルター結果が反映されることを確認
    await waitFor(() => {
      expect(screen.getByText('選択中:')).toBeInTheDocument();
    });
  });

  test('複数フィルターの組み合わせが正しく動作する', async () => {
    render(<FilterDemo />);
    
    // 検索フィルターを適用
    const searchInput = screen.getByPlaceholderText('タスクを検索...');
    fireEvent.change(searchInput, { target: { value: 'プロジェクト' } });
    
    // 優先度フィルターを適用
    const priorityDropdown = screen.getByLabelText('優先度');
    fireEvent.click(priorityDropdown);
    
    const highPriorityOption = screen.getByText('高');
    fireEvent.click(highPriorityOption);
    
    // 両方のフィルターが適用されることを確認
    await waitFor(() => {
      expect(screen.getByText(/個のフィルター/)).toBeInTheDocument();
    });
  });

  test('フィルタークリア機能が正しく動作する', async () => {
    render(<FilterDemo />);
    
    // フィルターを適用
    const searchInput = screen.getByPlaceholderText('タスクを検索...');
    fireEvent.change(searchInput, { target: { value: 'test' } });
    
    await waitFor(() => {
      expect(screen.getByText('クリア')).toBeInTheDocument();
    });
    
    // フィルターをクリア
    const clearButton = screen.getByText('クリア');
    fireEvent.click(clearButton);
    
    // フィルターがクリアされることを確認
    await waitFor(() => {
      expect(searchInput).toHaveValue('');
    });
  });

  test('フィルター結果が0件の場合の表示が正しい', async () => {
    render(<FilterDemo />);
    
    // 存在しないキーワードで検索
    const searchInput = screen.getByPlaceholderText('タスクを検索...');
    fireEvent.change(searchInput, { target: { value: 'nonexistent-task-xyz' } });
    
    // 空状態のメッセージが表示されることを確認
    await waitFor(() => {
      expect(screen.getByText('条件に一致するタスクが見つかりません')).toBeInTheDocument();
    });
  });

  test('統計情報が正しく更新される', async () => {
    render(<FilterDemo />);
    
    // 初期統計を確認
    const totalTasks = screen.getByText(/総タスク数/);
    expect(totalTasks).toBeInTheDocument();
    
    // フィルターを適用
    const completionDropdown = screen.getByLabelText('完了状態');
    fireEvent.click(completionDropdown);
    
    const completedOption = screen.getByText('完了済みのタスク');
    fireEvent.click(completedOption);
    
    // 統計が更新されることを確認
    await waitFor(() => {
      const displayedCount = screen.getByText(/表示中/);
      expect(displayedCount).toBeInTheDocument();
    });
  });
});