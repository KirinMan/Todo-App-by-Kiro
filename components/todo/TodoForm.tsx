/**
 * TodoForm コンポーネント
 * タスク作成・編集フォームの実装
 * React Hook Form によるフォーム管理とリアルタイムバリデーション機能
 * 要件: 1.1, 1.2, 2.1, 2.2, 2.3, 2.4
 */

import React from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CreateTodoInputSchema } from '../../lib/validations'
import { CreateTodoInput, Priority, Category } from '../../lib/types'
import { useTodoStore } from '../../lib/store'
import { Button, Input, Textarea, Dropdown, type DropdownOption } from '../ui'

export interface TodoFormProps {
  todo?: {
    id: string
    title: string
    description?: string
    priority: Priority
    category: Category
    dueDate?: Date
  }
  onSubmit: (data: CreateTodoInput) => void
  onCancel: () => void
  isLoading?: boolean
}

// 優先度オプション
const PRIORITY_OPTIONS: DropdownOption[] = [
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' }
]

export const TodoForm: React.FC<TodoFormProps> = ({
  todo,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const { categories } = useTodoStore()

  // カテゴリオプションを生成
  const categoryOptions: DropdownOption[] = categories.map(category => ({
    value: category.id,
    label: category.name
  }))

  // React Hook Form の設定
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid, isDirty },
    reset,
    watch
  } = useForm<CreateTodoInput>({
    resolver: zodResolver(CreateTodoInputSchema),
    defaultValues: {
      title: todo?.title || '',
      description: todo?.description || '',
      priority: todo?.priority || 'medium',
      categoryId: todo?.category?.id || categories[0]?.id || '',
      dueDate: todo?.dueDate || undefined
    },
    mode: 'onChange' // リアルタイムバリデーション
  })

  // フォーム送信処理
  const handleFormSubmit = (data: CreateTodoInput) => {
    onSubmit(data)
    if (!todo) {
      // 新規作成の場合はフォームをリセット
      reset()
    }
  }

  // 日付を文字列に変換するヘルパー関数
  const formatDateForInput = (date?: Date): string => {
    if (!date) return ''
    return date.toISOString().split('T')[0]
  }

  // 文字列を日付に変換するヘルパー関数
  const parseDateFromInput = (dateString: string): Date | undefined => {
    if (!dateString) return undefined
    return new Date(dateString)
  }

  // フォームの値を監視（デバッグ用）
  const watchedValues = watch()

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* タイトル入力 */}
      <div>
        <Input
          {...register('title')}
          label="タイトル *"
          placeholder="タスクのタイトルを入力してください"
          error={errors.title?.message}
          disabled={isLoading}
          autoFocus
        />
      </div>

      {/* 説明入力（リッチテキストエディタ風） */}
      <div>
        <Textarea
          {...register('description')}
          label="説明"
          placeholder="タスクの詳細な説明を入力してください（任意）"
          error={errors.description?.message}
          disabled={isLoading}
          rows={4}
          className="resize-y"
        />
      </div>

      {/* 優先度選択 */}
      <div>
        <Controller
          name="priority"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="優先度 *"
              options={PRIORITY_OPTIONS}
              value={field.value}
              onSelect={field.onChange}
              error={errors.priority?.message}
              disabled={isLoading}
              placeholder="優先度を選択してください"
            />
          )}
        />
      </div>

      {/* カテゴリ選択 */}
      <div>
        <Controller
          name="categoryId"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="カテゴリ"
              options={categoryOptions}
              value={field.value}
              onSelect={field.onChange}
              error={errors.categoryId?.message}
              disabled={isLoading || categoryOptions.length === 0}
              placeholder={categoryOptions.length === 0 ? 'カテゴリがありません' : 'カテゴリを選択してください'}
            />
          )}
        />
      </div>

      {/* 期限設定 */}
      <div>
        <Controller
          name="dueDate"
          control={control}
          render={({ field }) => (
            <Input
              type="date"
              label="期限"
              value={formatDateForInput(field.value)}
              onChange={(e) => field.onChange(parseDateFromInput(e.target.value))}
              error={errors.dueDate?.message}
              disabled={isLoading}
              min={new Date().toISOString().split('T')[0]} // 今日以降の日付のみ選択可能
            />
          )}
        />
      </div>

      {/* フォームアクションボタン */}
      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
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
          loading={isLoading}
          disabled={!isValid || isLoading}
        >
          {todo ? '更新' : '作成'}
        </Button>
      </div>

      {/* 開発時のデバッグ情報 */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-md text-xs">
          <details>
            <summary className="cursor-pointer font-medium">デバッグ情報</summary>
            <div className="mt-2 space-y-1">
              <div>Valid: {isValid ? '✅' : '❌'}</div>
              <div>Dirty: {isDirty ? '✅' : '❌'}</div>
              <div>Errors: {Object.keys(errors).length}</div>
              <pre className="mt-2 text-xs overflow-auto">
                {JSON.stringify({ values: watchedValues, errors }, null, 2)}
              </pre>
            </div>
          </details>
        </div>
      )}
    </form>
  )
}

TodoForm.displayName = 'TodoForm'