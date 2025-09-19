/**
 * TodoForm デモコンポーネント
 * TodoForm の動作確認とテスト用
 */

import React, { useState } from 'react'
import { TodoForm } from './TodoForm'
import { Modal, Button } from '../ui'
import { CreateTodoInput } from '../../lib/types'
import { useTodoStore } from '../../lib/store'

export const TodoFormDemo: React.FC = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  
  const { todos, addTodo, updateTodo } = useTodoStore()
  const firstTodo = todos[0] // 編集テスト用

  // 新規作成処理
  const handleCreate = async (data: CreateTodoInput) => {
    setIsLoading(true)
    try {
      // 実際の処理をシミュレート
      await new Promise(resolve => setTimeout(resolve, 1000))
      addTodo(data)
      setIsCreateModalOpen(false)
      console.log('Todo created:', data)
    } catch (error) {
      console.error('Failed to create todo:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // 編集処理
  const handleEdit = async (data: CreateTodoInput) => {
    if (!firstTodo) return
    
    setIsLoading(true)
    try {
      // 実際の処理をシミュレート
      await new Promise(resolve => setTimeout(resolve, 1000))
      updateTodo(firstTodo.id, {
        title: data.title,
        description: data.description,
        priority: data.priority,
        dueDate: data.dueDate
      })
      setIsEditModalOpen(false)
      console.log('Todo updated:', data)
    } catch (error) {
      console.error('Failed to update todo:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
        TodoForm デモ
      </h2>
      
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-2">新規作成フォーム</h3>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            新しいタスクを作成
          </Button>
        </div>

        {firstTodo && (
          <div>
            <h3 className="text-lg font-semibold mb-2">編集フォーム</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              編集対象: {firstTodo.title}
            </p>
            <Button onClick={() => setIsEditModalOpen(true)}>
              最初のタスクを編集
            </Button>
          </div>
        )}

        <div>
          <h3 className="text-lg font-semibold mb-2">現在のタスク一覧</h3>
          <div className="space-y-2">
            {todos.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400">タスクがありません</p>
            ) : (
              todos.map(todo => (
                <div key={todo.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
                  <div className="font-medium">{todo.title}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    優先度: {todo.priority} | カテゴリ: {todo.category.name}
                    {todo.dueDate && ` | 期限: ${todo.dueDate.toLocaleDateString()}`}
                  </div>
                  {todo.description && (
                    <div className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                      {todo.description}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 新規作成モーダル */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="新しいタスクを作成"
        size="lg"
      >
        <TodoForm
          onSubmit={handleCreate}
          onCancel={() => setIsCreateModalOpen(false)}
          isLoading={isLoading}
        />
      </Modal>

      {/* 編集モーダル */}
      {firstTodo && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title="タスクを編集"
          size="lg"
        >
          <TodoForm
            todo={firstTodo}
            onSubmit={handleEdit}
            onCancel={() => setIsEditModalOpen(false)}
            isLoading={isLoading}
          />
        </Modal>
      )}
    </div>
  )
}

TodoFormDemo.displayName = 'TodoFormDemo'