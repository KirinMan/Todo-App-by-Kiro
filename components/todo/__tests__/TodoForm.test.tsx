/**
 * TodoForm コンポーネントのテスト
 * フォーム機能、バリデーション、ユーザーインタラクションのテスト
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoForm } from '../TodoForm'
import { CreateTodoInput, Priority } from '../../../lib/types'
import { useTodoStore } from '../../../lib/store'

// Zustand ストアをモック
jest.mock('../../../lib/store', () => ({
  useTodoStore: jest.fn()
}))

const mockUseTodoStore = useTodoStore as jest.MockedFunction<typeof useTodoStore>

// テスト用のカテゴリデータ
const mockCategories = [
  { id: '1', name: 'Work', color: '#3B82F6' },
  { id: '2', name: 'Personal', color: '#10B981' },
  { id: '3', name: 'Shopping', color: '#F59E0B' }
]

// テスト用のTodoデータ
const mockTodo = {
  id: 'test-todo-1',
  title: 'Test Todo',
  description: 'Test description',
  priority: 'high' as Priority,
  category: mockCategories[0],
  dueDate: new Date('2024-12-31')
}

describe('TodoForm', () => {
  const mockOnSubmit = jest.fn()
  const mockOnCancel = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    mockUseTodoStore.mockReturnValue({
      categories: mockCategories,
      todos: [],
      filters: { search: '', priority: undefined, categoryId: undefined, completed: undefined },
      isLoading: false,
      addTodo: jest.fn(),
      updateTodo: jest.fn(),
      deleteTodo: jest.fn(),
      toggleTodo: jest.fn(),
      setFilters: jest.fn(),
      addCategory: jest.fn(),
      updateCategory: jest.fn(),
      deleteCategory: jest.fn()
    })
  })

  describe('新規作成フォーム', () => {
    it('正しくレンダリングされる', () => {
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      expect(screen.getByLabelText(/タイトル/)).toBeInTheDocument()
      expect(screen.getByLabelText(/説明/)).toBeInTheDocument()
      expect(screen.getByLabelText(/優先度/)).toBeInTheDocument()
      expect(screen.getByLabelText(/カテゴリ/)).toBeInTheDocument()
      expect(screen.getByLabelText(/期限/)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /作成/ })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /キャンセル/ })).toBeInTheDocument()
    })

    it('必須フィールドが空の場合、送信ボタンが無効になる', async () => {
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      const submitButton = screen.getByRole('button', { name: /作成/ })
      expect(submitButton).toBeDisabled()
    })

    it('有効なデータを入力すると送信ボタンが有効になる', async () => {
      const user = userEvent.setup()
      
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      // タイトルを入力
      const titleInput = screen.getByLabelText(/タイトル/)
      await user.type(titleInput, 'Test Task')

      // 送信ボタンが有効になるまで待機
      await waitFor(() => {
        const submitButton = screen.getByRole('button', { name: /作成/ })
        expect(submitButton).not.toBeDisabled()
      })
    })

    it('フォーム送信時に正しいデータが渡される', async () => {
      const user = userEvent.setup()
      
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      // フォームに入力
      await user.type(screen.getByLabelText(/タイトル/), 'Test Task')
      await user.type(screen.getByLabelText(/説明/), 'Test description')

      // 優先度を選択（ドロップダウンのテストは簡略化）
      const priorityDropdown = screen.getByLabelText(/優先度/)
      fireEvent.click(priorityDropdown)

      // 期限を設定
      const dueDateInput = screen.getByLabelText(/期限/)
      await user.type(dueDateInput, '2024-12-31')

      // フォーム送信
      const submitButton = screen.getByRole('button', { name: /作成/ })
      await waitFor(() => {
        expect(submitButton).not.toBeDisabled()
      })
      
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Test Task',
            description: 'Test description',
            priority: expect.any(String),
            categoryId: expect.any(String),
            dueDate: expect.any(Date)
          })
        )
      })
    })
  })

  describe('編集フォーム', () => {
    it('既存のTodoデータで初期化される', () => {
      render(
        <TodoForm
          todo={mockTodo}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      expect(screen.getByDisplayValue('Test Todo')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Test description')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /更新/ })).toBeInTheDocument()
    })

    it('編集時に正しいデータが送信される', async () => {
      const user = userEvent.setup()
      
      render(
        <TodoForm
          todo={mockTodo}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      // タイトルを変更
      const titleInput = screen.getByDisplayValue('Test Todo')
      await user.clear(titleInput)
      await user.type(titleInput, 'Updated Task')

      // フォーム送信
      const submitButton = screen.getByRole('button', { name: /更新/ })
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Updated Task',
            description: 'Test description',
            priority: 'high',
            categoryId: '1'
          })
        )
      })
    })
  })

  describe('バリデーション', () => {
    it('タイトルが空の場合エラーメッセージが表示される', async () => {
      const user = userEvent.setup()
      
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      const titleInput = screen.getByLabelText(/タイトル/)
      await user.type(titleInput, 'a')
      await user.clear(titleInput)

      await waitFor(() => {
        expect(screen.getByText(/タイトルは必須です/)).toBeInTheDocument()
      })
    })

    it('タイトルが長すぎる場合エラーメッセージが表示される', async () => {
      const user = userEvent.setup()
      
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      const titleInput = screen.getByLabelText(/タイトル/)
      const longTitle = 'a'.repeat(201) // 200文字を超える
      await user.type(titleInput, longTitle)

      await waitFor(() => {
        expect(screen.getByText(/タイトルは200文字以内で入力してください/)).toBeInTheDocument()
      })
    })

    it('説明が長すぎる場合エラーメッセージが表示される', async () => {
      const user = userEvent.setup()
      
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      const descriptionInput = screen.getByLabelText(/説明/)
      const longDescription = 'a'.repeat(1001) // 1000文字を超える
      await user.type(descriptionInput, longDescription)

      await waitFor(() => {
        expect(screen.getByText(/説明は1000文字以内で入力してください/)).toBeInTheDocument()
      })
    })
  })

  describe('ユーザーインタラクション', () => {
    it('キャンセルボタンクリック時にonCancelが呼ばれる', async () => {
      const user = userEvent.setup()
      
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      const cancelButton = screen.getByRole('button', { name: /キャンセル/ })
      await user.click(cancelButton)

      expect(mockOnCancel).toHaveBeenCalledTimes(1)
    })

    it('ローディング中はフォームが無効になる', () => {
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
          isLoading={true}
        />
      )

      expect(screen.getByLabelText(/タイトル/)).toBeDisabled()
      expect(screen.getByLabelText(/説明/)).toBeDisabled()
      expect(screen.getByRole('button', { name: /作成/ })).toBeDisabled()
    })
  })

  describe('アクセシビリティ', () => {
    it('適切なラベルとaria属性が設定されている', () => {
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      const titleInput = screen.getByLabelText(/タイトル/)
      expect(titleInput).toHaveAttribute('aria-invalid', 'false')

      const form = screen.getByRole('form') || titleInput.closest('form')
      expect(form).toBeInTheDocument()
    })

    it('エラー時に適切なaria属性が設定される', async () => {
      const user = userEvent.setup()
      
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      )

      const titleInput = screen.getByLabelText(/タイトル/)
      await user.type(titleInput, 'a')
      await user.clear(titleInput)

      await waitFor(() => {
        expect(titleInput).toHaveAttribute('aria-invalid', 'true')
        expect(titleInput).toHaveAttribute('aria-describedby')
      })
    })
  })
})