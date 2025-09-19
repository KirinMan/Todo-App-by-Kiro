/**
 * TodoItem コンポーネントのテスト
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TodoItem } from '../TodoItem';
import { Todo, Priority } from '../../../lib/types';

// モックデータ
const mockCategory = {
  id: 'cat-1',
  name: 'Work',
  color: '#3B82F6'
};

const mockTodo: Todo = {
  id: 'todo-1',
  title: 'Test Todo',
  description: 'Test Description',
  completed: false,
  priority: 'medium' as Priority,
  category: mockCategory,
  dueDate: new Date('2024-12-31'),
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01')
};

const mockProps = {
  todo: mockTodo,
  onToggle: jest.fn(),
  onDelete: jest.fn(),
  onEdit: jest.fn()
};

describe('TodoItem', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders todo item correctly', () => {
    render(<TodoItem {...mockProps} />);
    
    expect(screen.getByText('Test Todo')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
    expect(screen.getByText('優先度: 中')).toBeInTheDocument();
    expect(screen.getByText('Work')).toBeInTheDocument();
  });

  it('calls onToggle when checkbox is clicked', async () => {
    const user = userEvent.setup();
    render(<TodoItem {...mockProps} />);
    
    const checkbox = screen.getByRole('button', { name: /タスクを完了にする/ });
    await user.click(checkbox);
    
    expect(mockProps.onToggle).toHaveBeenCalledTimes(1);
  });

  it('enters edit mode when title is clicked', async () => {
    const user = userEvent.setup();
    render(<TodoItem {...mockProps} />);
    
    const title = screen.getByText('Test Todo');
    await user.click(title);
    
    expect(screen.getByDisplayValue('Test Todo')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test Description')).toBeInTheDocument();
  });

  it('enters edit mode when double clicked', async () => {
    const user = userEvent.setup();
    render(<TodoItem {...mockProps} />);
    
    const todoItem = screen.getByText('Test Todo').closest('div');
    await user.dblClick(todoItem!);
    
    expect(screen.getByDisplayValue('Test Todo')).toBeInTheDocument();
  });

  it('saves edit when save button is clicked', async () => {
    const user = userEvent.setup();
    render(<TodoItem {...mockProps} />);
    
    // Enter edit mode
    const title = screen.getByText('Test Todo');
    await user.click(title);
    
    // Edit title
    const titleInput = screen.getByDisplayValue('Test Todo');
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated Todo');
    
    // Save
    const saveButton = screen.getByText('保存');
    await user.click(saveButton);
    
    expect(mockProps.onEdit).toHaveBeenCalledWith({
      title: 'Updated Todo',
      description: 'Test Description'
    });
  });

  it('cancels edit when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<TodoItem {...mockProps} />);
    
    // Enter edit mode
    const title = screen.getByText('Test Todo');
    await user.click(title);
    
    // Edit title
    const titleInput = screen.getByDisplayValue('Test Todo');
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated Todo');
    
    // Cancel
    const cancelButton = screen.getByText('キャンセル');
    await user.click(cancelButton);
    
    expect(screen.getByText('Test Todo')).toBeInTheDocument();
    expect(mockProps.onEdit).not.toHaveBeenCalled();
  });

  it('saves edit when Enter key is pressed', async () => {
    const user = userEvent.setup();
    render(<TodoItem {...mockProps} />);
    
    // Enter edit mode
    const title = screen.getByText('Test Todo');
    await user.click(title);
    
    // Edit title and press Enter
    const titleInput = screen.getByDisplayValue('Test Todo');
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated Todo{enter}');
    
    expect(mockProps.onEdit).toHaveBeenCalledWith({
      title: 'Updated Todo',
      description: 'Test Description'
    });
  });

  it('cancels edit when Escape key is pressed', async () => {
    const user = userEvent.setup();
    render(<TodoItem {...mockProps} />);
    
    // Enter edit mode
    const title = screen.getByText('Test Todo');
    await user.click(title);
    
    // Edit title and press Escape
    const titleInput = screen.getByDisplayValue('Test Todo');
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated Todo{escape}');
    
    expect(screen.getByText('Test Todo')).toBeInTheDocument();
    expect(mockProps.onEdit).not.toHaveBeenCalled();
  });

  it('shows delete confirmation modal when delete button is clicked', async () => {
    const user = userEvent.setup();
    render(<TodoItem {...mockProps} />);
    
    // Hover to show action buttons
    const todoItem = screen.getByText('Test Todo').closest('div');
    await user.hover(todoItem!);
    
    // Click delete button
    const deleteButton = screen.getByLabelText('タスクを削除');
    await user.click(deleteButton);
    
    expect(screen.getByText('タスクの削除')).toBeInTheDocument();
    expect(screen.getByText(/「Test Todo」を削除してもよろしいですか？/)).toBeInTheDocument();
  });

  it('calls onDelete when delete is confirmed', async () => {
    const user = userEvent.setup();
    render(<TodoItem {...mockProps} />);
    
    // Hover to show action buttons
    const todoItem = screen.getByText('Test Todo').closest('div');
    await user.hover(todoItem!);
    
    // Click delete button
    const deleteButton = screen.getByLabelText('タスクを削除');
    await user.click(deleteButton);
    
    // Confirm delete
    const confirmButton = screen.getByText('削除');
    await user.click(confirmButton);
    
    expect(mockProps.onDelete).toHaveBeenCalledTimes(1);
  });

  it('shows completed state correctly', () => {
    const completedTodo = { ...mockTodo, completed: true };
    render(<TodoItem {...mockProps} todo={completedTodo} />);
    
    const title = screen.getByText('Test Todo');
    expect(title).toHaveClass('line-through');
    
    const checkbox = screen.getByRole('button', { name: /タスクを未完了にする/ });
    expect(checkbox).toHaveClass('bg-blue-600');
  });

  it('shows overdue styling for overdue tasks', () => {
    const overdueTodo = { 
      ...mockTodo, 
      dueDate: new Date('2020-01-01'),
      completed: false 
    };
    render(<TodoItem {...mockProps} todo={overdueTodo} />);
    
    const todoItem = screen.getByText('Test Todo').closest('div');
    expect(todoItem).toHaveClass('border-red-300');
  });

  it('shows priority badge with correct variant', () => {
    const highPriorityTodo = { ...mockTodo, priority: 'high' as Priority };
    render(<TodoItem {...mockProps} todo={highPriorityTodo} />);
    
    expect(screen.getByText('優先度: 高')).toBeInTheDocument();
  });

  it('shows category with custom color', () => {
    render(<TodoItem {...mockProps} />);
    
    const categoryBadge = screen.getByText('Work');
    expect(categoryBadge).toHaveStyle({
      borderColor: '#3B82F6',
      color: '#3B82F6'
    });
  });
});