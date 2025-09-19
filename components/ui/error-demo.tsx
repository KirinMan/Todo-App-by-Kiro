'use client'

import React, { useState } from 'react'
import { Button } from './button'
import { ErrorMessage } from './error-message'
import { useError } from '../providers/error-provider'
import { createAppError } from '@/lib/error-utils'

export const ErrorDemo: React.FC = () => {
  const [localError, setLocalError] = useState<string | null>(null)
  const { showError, clearError, error: globalError } = useError()

  const triggerLocalError = () => {
    setLocalError('これはローカルエラーの例です')
  }

  const triggerGlobalError = () => {
    showError('これはグローバルエラーの例です', 'demo_operation')
  }

  const triggerStorageError = () => {
    const storageError = createAppError(
      'QUOTA_EXCEEDED',
      'ストレージ容量が不足しています',
      { demo: true }
    )
    showError(storageError, 'storage_demo')
  }

  const triggerCriticalError = () => {
    const criticalError = createAppError(
      'DATA_CORRUPTION',
      'データが破損している可能性があります',
      { demo: true }
    )
    showError(criticalError, 'critical_demo')
  }

  const triggerComponentError = () => {
    // This will be caught by the Error Boundary
    throw new Error('コンポーネントエラーのテスト')
  }

  const clearLocalError = () => {
    setLocalError(null)
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">エラーハンドリングデモ</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          様々なタイプのエラーハンドリングをテストできます
        </p>
      </div>

      {/* Local Error Display */}
      {localError && (
        <ErrorMessage
          error={localError}
          type="error"
          onDismiss={clearLocalError}
          className="mb-4"
        />
      )}

      {/* Global Error Display */}
      {globalError && (
        <ErrorMessage
          error={globalError}
          type="critical"
          onDismiss={clearError}
          showDetails={process.env.NODE_ENV === 'development'}
          className="mb-4"
        />
      )}

      {/* Error Trigger Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">ローカルエラー</h3>
          <Button
            onClick={triggerLocalError}
            variant="secondary"
            className="w-full"
          >
            ローカルエラーを発生
          </Button>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">グローバルエラー</h3>
          <Button
            onClick={triggerGlobalError}
            variant="secondary"
            className="w-full"
          >
            グローバルエラーを発生
          </Button>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">ストレージエラー</h3>
          <Button
            onClick={triggerStorageError}
            variant="secondary"
            className="w-full"
          >
            ストレージエラーを発生
          </Button>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">重大なエラー</h3>
          <Button
            onClick={triggerCriticalError}
            variant="danger"
            className="w-full"
          >
            重大なエラーを発生
          </Button>
        </div>

        <div className="space-y-3 md:col-span-2">
          <h3 className="text-lg font-semibold">Error Boundary テスト</h3>
          <Button
            onClick={triggerComponentError}
            variant="danger"
            className="w-full"
          >
            コンポーネントエラーを発生 (Error Boundary)
          </Button>
        </div>
      </div>

      {/* Error Information */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-2">エラーハンドリング機能</h3>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
          <li>• ローカルエラー: コンポーネント内でのエラー表示</li>
          <li>• グローバルエラー: アプリ全体でのエラー管理</li>
          <li>• ストレージエラー: 復旧オプション付きダイアログ表示</li>
          <li>• 重大なエラー: 自動復旧機能付きエラー処理</li>
          <li>• Error Boundary: React コンポーネントエラーのキャッチ</li>
        </ul>
      </div>
    </div>
  )
}

export default ErrorDemo