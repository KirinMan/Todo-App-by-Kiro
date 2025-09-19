/**
 * FilterBar コンポーネントのテスト
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FilterBar } from '../FilterBar';
import { TodoFilters, Category } from '../../../lib/types';

// テスト用のサンプルデータ
const mockCategories: Category[] = [
  { id: '1', name: '仕事', color: '#3B82F6' },
  { id: '2', name: '個人', color: '#10B981' },
  { id: '3', name: '学習', color: '#F59E0B' }
];

const defaultFilters: TodoFilters = {
  search: '',
  priority: undefined,
  categoryId: undefined,
  completed: undefined,
  dueDateRange: undefined
};

const mockOnFiltersChange = jest.fn();
const mockOnClearFilters = jest.fn();

describe('FilterBar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderFilterBar = (filters: TodoFilters = defaultFilters) => {
    return render(
      <FilterBar
        filters={filters}
        categories={mockCategories}
        onFiltersChange={mockOnFiltersChange}
        onClearFilters={mockOnClearFilters}
      />
    );
  };

  test('基本的なレンダリングが正しく行われる', () => {
    renderFilterBar();
    
    expect(screen.getByText('検索・フィルター')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('タスクのタイトルや説明を検索...')).toBeInTheDocument();
  });

  test('検索入力が正しく動作する', async () => {
    renderFilterBar();
    
    const searchInput = screen.getByPlaceholderText('タスクのタイトルや説明を検索...');
    fireEvent.change(searchInput, { target: { value: 'React' } });
    
    // デバウンスを待つ
    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith({ search: 'React' });
    }, { timeout: 500 });
  });

  test('優先度フィルターが正しく動作する', () => {
    renderFilterBar();
    
    const priorityDropdown = screen.getByLabelText('優先度');
    fireEvent.click(priorityDropdown);
    
    const highPriorityOption = screen.getByText('高');
    fireEvent.click(highPriorityOption);
    
    expect(mockOnFiltersChange).toHaveBeenCalledWith({ priority: 'high' });
  });

  test('カテゴリフィルターが正しく動作する', () => {
    renderFilterBar();
    
    const categoryDropdown = screen.getByLabelText('カテゴリ');
    fireEvent.click(categoryDropdown);
    
    const workCategoryOption = screen.getByText('仕事');
    fireEvent.click(workCategoryOption);
    
    expect(mockOnFiltersChange).toHaveBeenCalledWith({ categoryId: '1' });
  });

  test('完了状態フィルターが正しく動作する', () => {
    renderFilterBar();
    
    const completionDropdown = screen.getByLabelText('完了状態');
    fireEvent.click(completionDropdown);
    
    const completedOption = screen.getByText('完了済みのタスク');
    fireEvent.click(completedOption);
    
    expect(mockOnFiltersChange).toHaveBeenCalledWith({ completed: true });
  });

  test('アクティブフィルターが表示される', () => {
    const activeFilters: TodoFilters = {
      search: 'React',
      priority: 'high',
      categoryId: '1',
      completed: false,
      dueDateRange: undefined
    };
    
    renderFilterBar(activeFilters);
    
    expect(screen.getByText('3個のフィルター')).toBeInTheDocument();
    expect(screen.getByText('検索: "React"')).toBeInTheDocument();
    expect(screen.getByText('優先度: 高')).toBeInTheDocument();
    expect(screen.getByText('カテゴリ: 仕事')).toBeInTheDocument();
    expect(screen.getByText('状態: 未完了')).toBeInTheDocument();
  });

  test('フィルタークリアボタンが正しく動作する', () => {
    const activeFilters: TodoFilters = {
      search: 'React',
      priority: 'high',
      categoryId: undefined,
      completed: undefined,
      dueDateRange: undefined
    };
    
    renderFilterBar(activeFilters);
    
    const clearButton = screen.getByText('クリア');
    fireEvent.click(clearButton);
    
    expect(mockOnClearFilters).toHaveBeenCalled();
  });

  test('フィルターがない場合はクリアボタンが表示されない', () => {
    renderFilterBar();
    
    expect(screen.queryByText('クリア')).not.toBeInTheDocument();
    expect(screen.queryByText(/個のフィルター/)).not.toBeInTheDocument();
  });

  test('コンパクトモードが正しく適用される', () => {
    const { container } = render(
      <FilterBar
        filters={defaultFilters}
        categories={mockCategories}
        onFiltersChange={mockOnFiltersChange}
        onClearFilters={mockOnClearFilters}
        compact={true}
      />
    );
    
    const filterGrid = container.querySelector('.grid');
    expect(filterGrid).toHaveClass('grid-cols-2', 'lg:grid-cols-4');
  });
});