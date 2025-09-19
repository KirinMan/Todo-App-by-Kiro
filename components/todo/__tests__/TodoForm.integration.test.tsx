/**
 * TodoForm 統合テスト
 * 実際のストアとの連携をテスト
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoFormDemo } from '../TodoFormDemo'

// 簡単な統合テスト
describe('TodoForm Integration', () => {
  it('TodoFormDemo がレンダリングされる', () => {
    render(<TodoFormDemo />)
    
    expect(screen.getByText('TodoForm デモ')).toBeInTheDocument()
    expect(screen.getByText('新しいタスクを作成')).toBeInTheDocument()
  })

  it('新規作成ボタンをクリックするとモーダルが開く', async () => {
    const user = userEvent.setup()
    
    render(<TodoFormDemo />)
    
    const createButton = screen.getByText('新しいタスクを作成')
    await user.click(createButton)
    
    // モーダルが開いているかチェック
    expect(screen.getByText('新しいタスクを作成')).toBeInTheDocument()
    expect(screen.getByLabelText(/タイトル/)).toBeInTheDocument()
  })
})